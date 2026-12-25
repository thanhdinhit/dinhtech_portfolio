"use client";

import { useEffect, useRef, useState } from "react";
import Go from "./Go";

const R = 13, SPEED = 34, GAP = 27;
const GOODS = [["Cảm biến độ ẩm", 12, 85], ["Van điện từ", 4, 210], ["Nguồn 24 V", 2, 365]] as const;
const SAID = "Chốt giao hàng vào thứ Sáu. Kiểm tra lại kho trước thứ Tư. Gửi báo giá mới cho khách.";
const NOTES = [["Quyết định", "Giao hàng vào thứ Sáu"], ["Việc cần làm", "Kiểm tra kho trước thứ Tư"], ["Việc cần làm", "Gửi báo giá mới cho khách"]];
const vnd = (k: number) => `${(k * 1000).toLocaleString("vi-VN")}`;
const TOTAL = GOODS.reduce((s, g) => s + g[1] * g[2], 0);

type Part = { x: number; lane: number; bad: boolean; turn: number };

/** Tìm các vùng sáng liền nhau trên ảnh đã tách ngưỡng (gán nhãn thành phần liên thông). */
function blobs(px: Uint8Array, W: number, cut: number) {
  const H = px.length / W;
  const seen = new Uint8Array(W * H), out: { x: number; y: number; w: number; h: number; n: number }[] = [], stack: number[] = [];
  for (let s = 0; s < px.length; s++) {
    if (seen[s] || px[s] < cut) continue;
    let a = W, b = 0, c = H, d = 0, n = 0;
    stack.push(s); seen[s] = 1;
    while (stack.length) {
      const i = stack.pop()!, x = i % W, y = (i / W) | 0;
      n++; if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      if (x > 0 && !seen[i - 1] && px[i - 1] >= cut) { seen[i - 1] = 1; stack.push(i - 1); }
      if (x < W - 1 && !seen[i + 1] && px[i + 1] >= cut) { seen[i + 1] = 1; stack.push(i + 1); }
      if (y > 0 && !seen[i - W] && px[i - W] >= cut) { seen[i - W] = 1; stack.push(i - W); }
      if (y < H - 1 && !seen[i + W] && px[i + W] >= cut) { seen[i + W] = 1; stack.push(i + W); }
    }
    if (n > 60) out.push({ x: a, y: c, w: b - a + 1, h: d - c + 1, n });
  }
  return out;
}

export default function Convert() {
  const cam = useRef<HTMLCanvasElement>(null), wave = useRef<HTMLCanvasElement>(null), root = useRef<HTMLDivElement>(null);
  const cut = useRef(135);
  const [cutUi, setCut] = useState(135);
  const [tally, setTally] = useState({ ok: 0, bad: 0 });
  const [t, setT] = useState(1); // 0..1 của một vòng đọc hoá đơn và ghi âm; 1 là đã xong, dùng cho bản tĩnh

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = cam.current!, g = c.getContext("2d")!, w = wave.current!, q = w.getContext("2d")!;
    const small = document.createElement("canvas"); 
    const s = small.getContext("2d", { willReadFrequently: true })!;
    let parts: Part[] = [];
    // Ảnh xử lý có đúng tỉ lệ của khung hiển thị nên hình không méo và khung nhận diện luôn khớp
    let W = 220, H = 140, px = new Uint8Array(W * H);
    const laneY = (n: number) => 32 + ((H - 50) * n) / 2;
    // Bảng nhiễu tính sẵn, mỗi khung đọc từ một vị trí khác
    const grain = Int8Array.from({ length: 65536 }, () => (Math.random() - 0.5) * 46), face = getComputedStyle(root.current!).fontFamily;
    let ok = 0, bad = 0, raf = 0, last = 0, time = 0, cycle = 0, ui = 0, seen = false, skip = false;

    const vision = (dt: number) => {
      s.fillStyle = "#3c3c3c"; s.fillRect(0, 0, W, H);
      const lit = s.createLinearGradient(0, 0, W, H); lit.addColorStop(0, "rgba(255,255,255,.16)"); lit.addColorStop(1, "rgba(0,0,0,.2)"); s.fillStyle = lit; s.fillRect(0, 0, W, H);
      for (const p of parts) {
        p.x += SPEED * dt;
        if (p.x > parts.length * GAP - 14) { p.x -= parts.length * GAP; p.bad = Math.random() < 0.24; p.turn = Math.random() * 6; }
        s.fillStyle = "#c4c4c4"; s.beginPath();
        // Sản phẩm lỗi bị mẻ một góc
        if (p.bad) { s.moveTo(p.x, laneY(p.lane)); s.arc(p.x, laneY(p.lane), R, p.turn, p.turn + 4.5); s.closePath(); } else s.arc(p.x, laneY(p.lane), R, 0, 7);
        s.fill();
      }
      const im = s.getImageData(0, 0, W, H);
      const from = (Math.random() * 65536) | 0;
      for (let i = 0; i < px.length; i++) { const v = im.data[i * 4] + grain[(i + from) & 65535]; px[i] = v; im.data[i * 4] = v * 0.72; im.data[i * 4 + 1] = v * 0.86; im.data[i * 4 + 2] = Math.min(255, v * 1.16 + 12); }
      s.putImageData(im, 0, 0);
      const k = c.width / W;
      g.imageSmoothingEnabled = true; g.drawImage(small, 0, 0, c.width, c.height);
      const dpr = c.width / c.clientWidth; g.lineWidth = 1.8 * dpr; g.font = `600 ${13 * dpr}px ${face}`;
      const gate = W * 0.62, full = Math.PI * R * R;
      g.strokeStyle = "rgba(255,255,255,.65)"; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(gate * k, 0); g.lineTo(gate * k, c.height); g.stroke(); g.setLineDash([]);
      for (const b of blobs(px, W, cut.current)) {
        const edge = b.x < 2 || b.x + b.w > W - 2, big = b.w > R * 3.2 || b.h > R * 3.2, good = b.n > full * 0.88;
        g.strokeStyle = big ? "#ffc766" : edge ? "rgba(255,255,255,.35)" : good ? "#4dffc3" : "#ff5f8a";
        g.strokeRect((b.x - 3) * k, (b.y - 3) * k, (b.w + 6) * k, (b.h + 6) * k);
        if (edge && !big) continue;
        g.fillStyle = g.strokeStyle; g.fillText(big ? "Dính nền" : good ? "Đạt" : "Lỗi", (b.x - 3) * k, (b.y - 6) * k);
        const mid = b.x + b.w / 2;
        if (!big && mid >= gate && mid < gate + SPEED * dt) { if (good) ok++; else bad++; }
      }
    };

    // Tín hiệu giả lập: giọng nói (hoạ âm có đường bao) cộng tiếng ồn; bộ lọc trung bình trượt hai lần
    const talk = (x: number) => { const e = Math.max(0, Math.sin(x * 2.1)) * (0.55 + 0.45 * Math.sin(x * 0.73 + 1)) ** 2; return e * (Math.sin(x * 31) * 0.62 + Math.sin(x * 47 + 1) * 0.38); };
    const noise = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (v - Math.floor(v) - 0.5) * 0.95; };
    const audio = () => {
      const X = w.width, Y = w.height, step = 3, n = Math.ceil(X / step), shift = Math.floor(time * 60), raw: number[] = [];
      for (let i = -8; i < n + 8; i++) raw.push(talk((i + shift) / 62) + noise(i + shift));
      const smooth = (a: number[], r: number) => a.map((_, i) => { let m = 0, k = 0; for (let j = Math.max(0, i - r); j <= Math.min(a.length - 1, i + r); j++) { m += a[j]; k++; } return m / k; });
      const clean = smooth(smooth(raw, 2), 1);
      q.clearRect(0, 0, X, Y);
      const line = (a: number[], amp: number, mid: number, color: string, wide: number) => { q.beginPath(); for (let i = 0; i < n; i++) { const v = a[i + 8] * amp; q.moveTo(i * step, mid - v); q.lineTo(i * step, mid + v || mid + 1); } q.strokeStyle = color; q.lineWidth = wide; q.stroke(); };
      line(raw, Y * 0.2, Y * 0.27, "#7f8bd6", 2); line(clean, Y * 0.32, Y * 0.74, "#ffb64d", 2.4);
    };

    const size = () => { const d = Math.min(devicePixelRatio, 1.5); for (const n of [c, w]) { n.width = Math.max(1, n.clientWidth * d); n.height = Math.max(1, n.clientHeight * d); } const ar = c.width / c.height;
      W = Math.round(Math.max(200, 122 * ar)); H = Math.round(W / ar); small.width = W; small.height = H; px = new Uint8Array(W * H);
      // Ba làn so le; số sản phẩm chia hết cho 3 nên vòng lặp không làm hai sản phẩm chạm nhau
      const n = Math.ceil((W + 40) / GAP / 3) * 3;
      if (parts.length !== n) parts = Array.from({ length: n }, (_, i) => ({ x: i * GAP - 6, lane: (i * 2) % 3, bad: i % 4 === 2, turn: i }));
      vision(0);
      if (still) setTally({ ok: parts.filter((p) => !p.bad).length, bad: parts.filter((p) => p.bad).length }); audio(); };
    const loop = (ms: number) => {
      raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0;
      if ((skip = !skip)) return; // 30 khung mỗi giây là đủ
      const dt = Math.max(0, Math.min((ms - last) / 1000, 0.08)); last = ms; time += dt; cycle = (cycle + dt / 13) % 1;
      vision(dt); audio();
      if (ms - ui > 160) { ui = ms; setT(Math.min(1, cycle / 0.72)); setTally((o) => (o.ok === ok && o.bad === bad ? o : { ok, bad })); }
    };
    const wake = () => { if (seen && !raf && !still && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
    const ro = new ResizeObserver(size);
    ro.observe(c); eye.observe(root.current!); document.addEventListener("visibilitychange", wake);
    const redo = () => still && vision(0);
    c.addEventListener("cut", redo);
    return () => { cancelAnimationFrame(raf); eye.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", wake); c.removeEventListener("cut", redo); };
  }, []);

  const rows = Math.min(GOODS.length, Math.floor(t * 4.4)), done = rows === GOODS.length;
  const said = SAID.slice(0, Math.round(SAID.length * Math.min(1, t * 1.15))), notes = NOTES.filter((_, i) => t > 0.36 + i * 0.27).length;
  const all = Math.max(1, tally.ok + tally.bad);
  return (
    <div className="convert" ref={root}>
      <section style={{ "--c": "#ff7fb8" } as React.CSSProperties}>
        <div className="in">
          <h3>Hình ảnh</h3>
          <canvas ref={cam} role="img" aria-label="Băng chuyền nhìn từ camera, mỗi sản phẩm được khoanh và phân loại đạt hoặc lỗi" />
          <label htmlFor="cut">Ngưỡng tách nền <b>{cutUi}</b></label>
          <input id="cut" type="range" min="40" max="210" value={cutUi} onChange={(e) => { cut.current = +e.target.value; setCut(cut.current); cam.current?.dispatchEvent(new Event("cut")); }} />
        </div>
        <p className="via">Thị giác máy</p>
        <div className="out ppt">
          <h4>Sản lượng ca sáng</h4>
          <div className="chart"><i style={{ height: `${12 + (tally.ok / all) * 88}%` }}><b>{tally.ok}</b>Đạt</i><i style={{ height: `${12 + (tally.bad / all) * 88}%` }}><b>{tally.bad}</b>Lỗi</i></div>
          <span>Slide</span>
        </div>
      </section>

      <section style={{ "--c": "#3fe8c0" } as React.CSSProperties}>
        <div className="in">
          <h3>Giấy tờ</h3>
          <div className="bill" style={{ "--y": `${8 + t * 86}%` } as React.CSSProperties}>
            <b>HOÁ ĐƠN</b><small>Số 0142</small>
            {GOODS.map(([n, k, p], i) => <p key={n} data-on={i < rows ? "1" : "0"}><span>{n}</span><span>{k}</span><span>{vnd(k * p)}</span></p>)}
            <p data-on={done ? "1" : "0"} className="sum"><span>Tổng cộng</span><span /><span>{vnd(TOTAL)}</span></p>
            <i data-on={t < 1 ? "1" : "0"} />
          </div>
        </div>
        <p className="via">OCR</p>
        <div className="out xls">
          <p className="fx">{done ? "=SUM(C2:C4)" : "…"}</p>
          <table>
            <thead><tr><th>Mặt hàng</th><th>SL</th><th>Thành tiền</th></tr></thead>
            <tbody>
              {GOODS.map(([n, k, p], i) => <tr key={n} data-on={i < rows ? "1" : "0"}><td>{n}</td><td>{k}</td><td>{vnd(k * p)}</td></tr>)}
              <tr data-on={done ? "1" : "0"} className="sum"><td>Tổng</td><td /><td>{vnd(TOTAL)}</td></tr>
            </tbody>
          </table>
          <span>Excel</span>
        </div>
      </section>

      <section style={{ "--c": "#ffb64d" } as React.CSSProperties}>
        <div className="in">
          <h3>Giọng nói</h3>
          <canvas ref={wave} role="img" aria-label="Hai dạng sóng: âm thanh lẫn tiếng ồn ở trên, âm thanh sau khi lọc ở dưới" />
          <p className="said">{said}<i /></p>
        </div>
        <p className="via">Nhận dạng tiếng nói</p>
        <div className="out doc">
          <h4>Biên bản cuộc họp</h4>
          {NOTES.map(([k, v], i) => <p key={v} data-on={i < notes ? "1" : "0"}><b>{k}</b>{v}</p>)}
          <span>Word</span>
        </div>
      </section>
      <div className="after">
        <p>Tách ngưỡng, đếm sản phẩm và lọc âm được tính trực tiếp trong trình duyệt. Phần OCR và nhận dạng tiếng nói là mô phỏng.</p>
        <Go to="#dich-vu" topic="dich-vu" value="van-phong">Dịch vụ văn phòng</Go>
        <Go to="#dich-vu" topic="dich-vu" value="tool">Tool tự động hoá</Go>
      </div>
    </div>
  );
}
