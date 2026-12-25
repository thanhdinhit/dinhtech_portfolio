"use client";

import { useEffect, useRef, useState } from "react";
import { createStream, rms, type Sample } from "@/lib/kalman";

const SPAN = 260;

export default function SignalLab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const level = useRef(12);
  const [sigma, setSigma] = useState(12);
  const [err, setErr] = useState<[number, number] | null>(null);
  useEffect(() => { level.current = sigma; }, [sigma]);

  useEffect(() => {
    const c = canvas.current!, g = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = createStream();
    const list: Sample[] = [];
    const push = () => { list.push(next(level.current)); if (list.length > SPAN) list.shift(); };
    for (let i = 0; i < SPAN + 80; i++) push();
    const report = () => setErr([rms(list, "raw"), rms(list, "est")]);
    let raf = 0, last = 0, seen = false, owed = 0, count = 0;

    const draw = () => {
      const d = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      const X = (i: number) => (i / (SPAN - 1)) * w, Y = (v: number) => h / 2 - (v / 90) * (h / 2);
      g.strokeStyle = "#25317a"; g.lineWidth = 1;
      for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, (h * i) / 6); g.lineTo(w, (h * i) / 6); g.stroke(); }
      g.fillStyle = "#8f9ce0";
      list.forEach((s, i) => { g.beginPath(); g.arc(X(i), Y(s.raw), 1.9, 0, 7); g.fill(); });
      g.beginPath(); list.forEach((s, i) => (i ? g.lineTo(X(i), Y(s.est)) : g.moveTo(X(i), Y(s.est))));
      g.strokeStyle = "#4ff5d8"; g.lineWidth = 3.5; g.lineJoin = "round"; g.stroke();
    };
    const loop = (ms: number) => {
      raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0;
      owed += Math.max(0, Math.min((ms - last) / 1000, 0.05)) * 45; last = ms;
      while (owed >= 1) { push(); owed--; }
      if (++count % 20 === 0) report();
      draw();
    };
    const wake = () => { if (seen && !raf && !still && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
    const ro = new ResizeObserver(draw);
    const redo = () => { if (still) { for (let i = 0; i < SPAN; i++) push(); report(); draw(); } };
    eye.observe(c); ro.observe(c); report(); draw();
    c.addEventListener("relevel", redo);
    document.addEventListener("visibilitychange", wake);
    return () => { cancelAnimationFrame(raf); eye.disconnect(); ro.disconnect(); c.removeEventListener("relevel", redo); document.removeEventListener("visibilitychange", wake); };
  }, []);

  // Khi tắt chuyển động, tính lại một lần theo mức nhiễu mới
  useEffect(() => { canvas.current?.dispatchEvent(new Event("relevel")); }, [sigma]);

  const pct = err && err[0] > 0 ? Math.round((1 - err[1] / err[0]) * 100) : 0;
  return (
    <figure className="lab">
      <figcaption><b>Từ dữ liệu thô đến tín hiệu tin cậy</b> Bộ lọc Kalman ước lượng quỹ đạo thật từ cảm biến nhiễu, tính trực tiếp trên trang.</figcaption>
      <canvas ref={canvas} role="img" aria-label="Các điểm đo nhiễu và đường ước lượng của bộ lọc Kalman" />
      <div className="readout">
        <p><span className="dot" />Đo thô <b>{err ? err[0].toFixed(1) : "–"}</b></p>
        <p><span className="dash-key" />Sau lọc <b>{err ? err[1].toFixed(1) : "–"}</b></p>
        <p>Sai số giảm <b>{pct}%</b></p>
        <label htmlFor="sigma">Độ nhiễu cảm biến<input id="sigma" type="range" min={2} max={30} value={sigma} onChange={(e) => setSigma(+e.target.value)} /></label>
      </div>
    </figure>
  );
}
