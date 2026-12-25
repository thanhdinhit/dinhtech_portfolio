import * as THREE from "three";

/** Kích thước bo mạch (đơn vị cảnh 3D) và vị trí linh kiện, tính từ tâm bo. */
export const BOARD = { w: 10, d: 6.8 };
export const HOLES: [number, number][] = [[-4.62, -3.02], [4.62, -3.02], [-4.62, 3.02], [4.62, 3.02]];
export const AT = {
  mcu: [0, 0.1],
  esp: [-3.1, -1.95],
  ai: [2.7, -1.75],
  tft: [2.62, 1.5],
  relay: [-3.05, 0.95],
  term: [-3.05, 2.75],
  header: [0, -2.95],
  usb: [4.66, -0.15],
  sd: [0.1, 2.72],
} as const;

export type Pt = [number, number];

/** Đường mạch gập 45 độ giữa hai chân. `v`: đi dọc trước. */
function leg(a: Pt, b: Pt, v = false): Pt[] {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const k = Math.min(Math.abs(dx), Math.abs(dz));
  const sx = Math.sign(dx), sz = Math.sign(dz);
  const s = (v ? Math.abs(dz) - k : Math.abs(dx) - k) / 2;
  const p: Pt = v ? [a[0], a[1] + sz * Math.max(s, 0)] : [a[0] + sx * Math.max(s, 0), a[1]];
  const q: Pt = [p[0] + sx * k, p[1] + sz * k];
  return [a, p, q, b];
}

const bus = (n: number, f: (i: number) => [Pt, Pt, boolean?]): Pt[][] =>
  Array.from({ length: n }, (_, i) => leg(...f(i)));

/** Mọi đường tín hiệu; cảnh 3D cũng dùng danh sách này để chạy xung. */
export const NETS: Pt[][] = [
  ...bus(8, (i) => [[-2.12, -2.45 + i * 0.16], [-0.86, -0.42 + i * 0.08]]),
  ...bus(8, (i) => [[0.86, -0.5 + i * 0.07], [1.78, -2.35 + i * 0.16]]),
  ...bus(7, (i) => [[0.86, 0.22 + i * 0.075], [1.2, 0.72 + i * 0.2]]),
  ...bus(6, (i) => [[-0.86, 0.36 + i * 0.08], [-2.0, 0.7 + i * 0.13]]),
  ...bus(9, (i) => [[-0.4 + i * 0.1, -0.76], [-0.9 + i * 0.225, -2.7], true]),
  ...bus(6, (i) => [[-0.2 + i * 0.09, 0.96], [-0.28 + i * 0.15, 2.25], true]),
  ...bus(2, (i) => [[0.86, 0.06 + i * 0.07], [4.3, -0.2 + i * 0.1]]),
  leg([-4.35, -0.5], [-3.7, 0.4], true),
  leg([-4.2, 1.5], [-4.05, 2.45], true),
  leg([-3.6, 1.5], [-3.5, 2.45], true),
  leg([-3.0, 1.5], [-2.95, 2.45], true),
  leg([-2.4, 1.5], [-2.4, 2.45], true),
  leg([3.6, -1.75], [4.55, -0.55]),
  leg([3.6, -2.2], [4.7, -2.5]),
];

export type Smd = { x: number; z: number; r: number; kind: "r" | "c" };
export const SMD: Smd[] = [
  ...Array.from({ length: 6 }, (_, i): Smd => ({ x: -1.75 + i * 0.2, z: 1.75, r: 0, kind: "r" })),
  ...Array.from({ length: 5 }, (_, i): Smd => ({ x: 1.45 + i * 0.24, z: -0.42, r: 0, kind: "c" })),
  ...Array.from({ length: 5 }, (_, i): Smd => ({ x: 3.85, z: -2.45 + i * 0.26, r: 1, kind: i % 2 ? "r" : "c" })),
  { x: -1.15, z: 1.15, r: 1, kind: "c" }, { x: 1.05, z: -1.0, r: 1, kind: "c" }, { x: -1.15, z: -0.95, r: 1, kind: "c" },
  { x: 3.1, z: -0.45, r: 0, kind: "r" }, { x: 3.4, z: -0.45, r: 0, kind: "r" },
  { x: -1.9, z: -0.6, r: 0, kind: "c" }, { x: -1.9, z: -0.35, r: 0, kind: "c" },
];

type Layer = "color" | "glow" | "orm" | "bump" | "copper" | "plane";

export function boardTexture(layer: Layer, font: string, res: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = BOARD.w * res;
  c.height = BOARD.d * res;
  const g = c.getContext("2d")!;
  g.scale(res, res);
  g.translate(BOARD.w / 2, BOARD.d / 2);
  g.lineCap = g.lineJoin = "round";

  // Mỗi lớp vẽ cùng hình, chỉ khác bảng màu. orm: G = độ nhám, B = độ kim loại.
  const ink = {
    color: { bg: "#0c1838", pour: "#12234f", trace: "#2f66d8", pad: "#ffcf7a", hole: "#03060f", silk: "#e6eeff" },
    orm: { bg: "#006a00", pour: "#006000", trace: "#005a00", pad: "#0040f0", hole: "#00ff00", silk: "#00c800" },
    bump: { bg: "#404040", pour: "#585858", trace: "#909090", pad: "#a0a0a0", hole: "#000000", silk: "#747474" },
    glow: { bg: "#000000", pour: "", trace: "#ffffff", pad: "#000000", hole: "", silk: "" },
    copper: { bg: "", pour: "", trace: "#e9a35c", pad: "#f3c06a", hole: "", silk: "" },
    plane: { bg: "#e0965a", pour: "", trace: "", pad: "", hole: "", silk: "" },
  }[layer];

  if (ink.bg) { g.fillStyle = ink.bg; g.fillRect(-5, -3.4, 10, 6.8); }

  if (layer === "plane") {
    // Lớp đất: đồng phủ kín, khoét lỗ quanh via
    g.globalCompositeOperation = "destination-out";
    for (const n of NETS) for (const p of [n[0], n[n.length - 1]]) { g.beginPath(); g.arc(p[0], p[1], 0.07, 0, 7); g.fill(); }
    for (const [x, z] of HOLES) { g.beginPath(); g.arc(x, z, 0.3, 0, 7); g.fill(); }
    return finish(c, true);
  }

  if (ink.pour) {
    g.fillStyle = ink.pour;
    const pour = (pts: Pt[]) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
    pour([[-4.85, 0.1], [-2.1, 0.1], [-1.75, 0.45], [-1.75, 3.25], [-4.85, 3.25]]);
    pour([[1.6, -3.25], [4.85, -3.25], [4.85, -0.6], [4.5, -0.25], [1.9, -0.7], [1.6, -1]]);
    pour([[0.9, 0.95], [1.1, 0.75], [4.85, 0.75], [4.85, 3.25], [0.95, 3.25]]);
  }

  g.strokeStyle = ink.trace;
  NETS.forEach((n, i) => {
    g.lineWidth = i > 45 ? 0.1 : 0.032;
    g.beginPath();
    n.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p)));
    g.stroke();
  });

  const pad = (x: number, z: number, w: number, d: number) => { g.fillStyle = ink.pad; g.fillRect(x - w / 2, z - d / 2, w, d); };
  const via = (x: number, z: number, r: number, h = r * 0.5) => {
    g.fillStyle = ink.pad; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill();
    if (ink.hole) { g.fillStyle = ink.hole; g.beginPath(); g.arc(x, z, h, 0, 7); g.fill(); }
  };

  for (let x = -4.6; x < 4.7; x += 0.32) for (const z of [-3.28, 3.28]) if (Math.abs(x) < 4.25) via(x, z, 0.035);
  for (let z = -2.6; z < 2.7; z += 0.32) { via(-4.88, z, 0.035); if (Math.abs(z + 0.15) > 0.6) via(4.88, z, 0.035); }
  for (const n of NETS) { const e = n[n.length - 1]; via(e[0], e[1], 0.05); }
  for (const [x, z] of HOLES) via(x, z, 0.28, 0.17);

  for (let i = 0; i < 16; i++) {
    const o = -0.6 + i * 0.08;
    pad(AT.mcu[0] + o, AT.mcu[1] - 0.86, 0.05, 0.16); pad(AT.mcu[0] + o, AT.mcu[1] + 0.86, 0.05, 0.16);
    pad(AT.mcu[0] - 0.86, AT.mcu[1] + o, 0.16, 0.05); pad(AT.mcu[0] + 0.86, AT.mcu[1] + o, 0.16, 0.05);
  }
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) pad(AT.esp[0] + s * 0.93, AT.esp[1] - 0.6 + i * 0.155, 0.14, 0.09);
  for (let i = 0; i < 20; i++) via(AT.header[0] - 1.14 + (i % 10) * 0.253, AT.header[1] - 0.127 + Math.floor(i / 10) * 0.253, 0.085);
  for (const s of SMD) for (const k of [-1, 1]) s.r ? pad(s.x, s.z + k * 0.09, 0.12, 0.07) : pad(s.x + k * 0.09, s.z, 0.07, 0.12);

  if (ink.silk) {
    g.strokeStyle = g.fillStyle = ink.silk;
    g.lineWidth = 0.026;
    const frame = (x: number, z: number, w: number, d: number) => g.strokeRect(x - w / 2, z - d / 2, w, d);
    const text = (t: string, x: number, z: number, size: number, weight = 600, align: CanvasTextAlign = "left") => {
      g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.fillText(t, x, z);
    };
    frame(AT.mcu[0], AT.mcu[1], 2.0, 2.0);
    frame(AT.esp[0], AT.esp[1], 2.14, 2.76);
    frame(AT.ai[0], AT.ai[1], 1.92, 1.92);
    frame(AT.header[0], AT.header[1], 2.66, 0.62);
    frame(AT.tft[0], AT.tft[1], 3.3, 2.3);
    g.beginPath(); g.arc(AT.mcu[0] - 1.1, AT.mcu[1] - 1.1, 0.04, 0, 7); g.fill();
    text("U1", 1.06, 1.06, 0.17); text("U2", -1.95, -3.05, 0.17); text("U3", 1.45, -2.6, 0.17);
    text("J1", -1.62, -2.88, 0.17); text("J2", 4.3, 0.42, 0.17); text("J3", -1.72, 2.8, 0.17);
    text("K1", -4.55, 0.42, 0.17); text("K2", -1.95, 0.42, 0.17); text("DS1", 1.02, 2.84, 0.17);
    text("DinhTech", -1.85, 2.12, 0.34, 700);
    for (let i = 0; i < 6; i++) text(`R${i + 1}`, -1.75 + i * 0.2, 1.62, 0.09, 500, "center");
  }
  return finish(c, layer !== "orm" && layer !== "bump");
}

function finish(c: HTMLCanvasElement, srgb: boolean) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Chữ khắc trên mặt chip. */
export function markTexture(lines: string[], font: string, opt: { w: number; h: number; ink?: string; size?: number; dot?: boolean; align?: "left" | "center" }) {
  const c = document.createElement("canvas");
  const k = 256;
  c.width = opt.w * k; c.height = opt.h * k;
  const g = c.getContext("2d")!;
  g.fillStyle = opt.ink ?? "#cfe0ff";
  const size = (opt.size ?? 0.2) * k;
  const center = opt.align === "center";
  g.textAlign = center ? "center" : "left";
  g.textBaseline = "middle";
  lines.forEach((l, i) => {
    g.font = `${i ? 500 : 700} ${i ? size * 0.72 : size}px ${font}`;
    g.fillText(l, center ? c.width / 2 : size * 0.7, c.height / 2 + (i - (lines.length - 1) / 2) * size * 1.12);
  });
  if (opt.dot) { g.beginPath(); g.arc(size * 0.62, size * 0.62, size * 0.17, 0, 7); g.fill(); }
  return finish(c, true);
}

/** Anten ziczac của module Wi-Fi. */
export function antennaTexture() {
  const c = document.createElement("canvas");
  c.width = 460; c.height = 150;
  const g = c.getContext("2d")!;
  g.strokeStyle = "#e8c27c"; g.lineWidth = 13; g.lineJoin = "miter";
  g.beginPath(); g.moveTo(40, 150); g.lineTo(40, 25);
  for (let i = 0; i < 5; i++) { const x = 40 + i * 76; g.lineTo(x + 38, 25); g.lineTo(x + 38, 112); g.lineTo(x + 76, 112); g.lineTo(x + 76, 25); }
  g.stroke();
  return finish(c, true);
}

/** Màn hình TFT trên bo: vẽ lại vài lần mỗi giây. */
export function screenTexture(font: string) {
  const c = document.createElement("canvas");
  c.width = 720; c.height = 480;
  const g = c.getContext("2d")!;
  const tex = finish(c, true);
  const draw = (t: number) => {
    g.fillStyle = "#070d24"; g.fillRect(0, 0, 720, 480);
    const bar = g.createLinearGradient(0, 0, 720, 0); bar.addColorStop(0, "#1f6bff"); bar.addColorStop(1, "#8a4dff"); g.fillStyle = bar; g.fillRect(0, 0, 720, 74);
    g.fillStyle = "#fff"; g.font = `700 34px ${font}`; g.textAlign = "left"; g.textBaseline = "middle";
    g.fillText("Trạm điều khiển", 28, 39);
    g.fillStyle = Math.sin(t * 4) > -0.2 ? "#4dffc3" : "#5a6cc0"; g.beginPath(); g.arc(680, 38, 11, 0, 7); g.fill();

    const cell = (x: number, name: string, v: string) => {
      g.fillStyle = "#9fb2e6"; g.font = `500 24px ${font}`; g.fillText(name, x, 116);
      g.fillStyle = "#ffffff"; g.font = `700 60px ${font}`; g.fillText(v, x, 168);
    };
    cell(28, "Nhiệt độ", `${(27.4 + Math.sin(t * 0.4) * 0.8).toFixed(1)}°`);
    cell(262, "Độ ẩm", `${Math.round(58 + Math.sin(t * 0.3 + 1) * 6)}%`);
    cell(490, "Bơm", Math.sin(t * 0.5) > 0 ? "Bật" : "Tắt");

    g.beginPath();
    for (let x = 0; x <= 664; x += 8) {
      const y = 340 - Math.sin(x * 0.014 + t * 0.9) * 38 - Math.sin(x * 0.041 + t * 1.7) * 14;
      if (x) g.lineTo(28 + x, y); else g.moveTo(28, y);
    }
    g.strokeStyle = "#35dcff"; g.lineWidth = 7; g.stroke();
    g.lineTo(692, 440); g.lineTo(28, 440); g.closePath(); g.fillStyle = "rgba(53,220,255,.2)"; g.fill();
    tex.needsUpdate = true;
  };
  draw(0);
  return { tex, draw };
}

/** Chấm sáng mềm cho xung tín hiệu. */
export function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "#fff"); r.addColorStop(0.35, "rgba(255,255,255,.75)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return finish(c, true);
}
