// Mô phỏng xe robot dò line điều khiển bằng PD. Tách khỏi giao diện để dễ thử.

export const WORLD = { w: 900, h: 520 };
export type P = { x: number; y: number };

/** Vạch đường khép kín, chia thành các điểm cách đều nhau. */
export const LINE: P[] = (() => {
  const raw: P[] = [];
  for (let i = 0; i < 2400; i++) {
    const t = (i / 2400) * Math.PI * 2;
    raw.push({
      x: 450 + Math.cos(t) * 345 * (1 + 0.1 * Math.sin(5 * t)),
      y: 260 + Math.sin(t) * 200 * (1 + 0.1 * Math.sin(5 * t)),
    });
  }
  const out: P[] = [raw[0]];
  for (const p of raw) {
    const q = out[out.length - 1];
    if (Math.hypot(p.x - q.x, p.y - q.y) >= 4) out.push(p);
  }
  return out;
})();

export type Bot = { x: number; y: number; th: number; om: number; at: number; err: number; lost: number; laps: number };

const SPEED = 190, SENSOR = 26, LAG = 0.19, LOST = 62;

const heading = (i: number) => {
  const a = LINE[i % LINE.length], b = LINE[(i + 2) % LINE.length];
  return Math.atan2(b.y - a.y, b.x - a.x);
};

export function place(at = 0): Bot {
  return { ...LINE[at], th: heading(at), om: 0, at, err: 0, lost: 0, laps: 0 };
}

/** Một bước mô phỏng. kp, kd trong khoảng 0..10. Trả về false khi robot lạc vạch. */
export function step(b: Bot, kp: number, kd: number, dt: number): boolean {
  const sx = b.x + Math.cos(b.th) * SENSOR, sy = b.y + Math.sin(b.th) * SENSOR;
  let best = 1e9, at = b.at;
  for (let k = -12; k <= 26; k++) {
    const i = (b.at + k + LINE.length) % LINE.length;
    const d = Math.hypot(LINE[i].x - sx, LINE[i].y - sy);
    if (d < best) { best = d; at = i; }
  }
  if (at < b.at - LINE.length / 2) b.laps++;
  b.at = at;

  const h = heading(at);
  const err = -Math.sin(h) * (LINE[at].x - sx) + Math.cos(h) * (LINE[at].y - sy);
  const cmd = kp * 0.055 * err + kd * 0.0075 * ((err - b.err) / dt);
  b.err = err;
  b.om += ((Math.max(-9, Math.min(9, cmd)) - b.om) * dt) / LAG;
  b.th += b.om * dt;
  b.x += Math.cos(b.th) * SPEED * dt;
  b.y += Math.sin(b.th) * SPEED * dt;
  return Math.abs(err) < LOST && best < LOST * 1.4;
}

export type Verdict = "ok" | "wobble" | "late";

/** Nhận xét từ khoảng 2,5 giây độ lệch gần nhất (60 mẫu mỗi giây). */
export function judge(errs: number[]): Verdict {
  const rms = Math.sqrt(errs.reduce((s, e) => s + e * e, 0) / Math.max(errs.length, 1));
  const turns = errs.slice(1).filter((e, i) => e * errs[i] < 0).length;
  return turns >= 4 && rms > 8 ? "wobble" : rms > 17 ? "late" : "ok";
}
