"use client";

import { useEffect, useRef, useState } from "react";
import { LINE, WORLD, judge, place, step } from "@/lib/follower";

const START = { kp: 4, kd: 7 };
const NOTES = { ok: "Quỹ đạo ổn định", wobble: "Dao động quanh vạch: giảm Kp hoặc tăng Kd", late: "Vào cua trễ: tăng Kp" };

export default function LineFollower() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const gain = useRef(START);
  const redo = useRef<() => void>(() => {});
  const [kp, setKp] = useState(START.kp);
  const [kd, setKd] = useState(START.kd);
  const [note, setNote] = useState(NOTES.ok);

  useEffect(() => { gain.current = { kp, kd }; }, [kp, kd]);

  useEffect(() => {
    const c = canvas.current!, g = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let bot = place(20), trail: { x: number; y: number }[] = [], errs: number[] = [];
    let k = 1, raf = 0, last = 0, seen = false, wait = 0, tick = 0;

    const size = () => {
      const d = Math.min(devicePixelRatio, 2);
      c.width = c.clientWidth * d; c.height = (c.clientWidth * WORLD.h * d) / WORLD.w;
      k = c.width / WORLD.w; draw();
    };
    const draw = () => {
      g.setTransform(k, 0, 0, k, 0, 0);
      g.fillStyle = "#0d1236"; g.fillRect(0, 0, WORLD.w, WORLD.h);
      g.fillStyle = "#26307a"; for (let x = 30; x < WORLD.w; x += 42) for (let y = 30; y < WORLD.h; y += 42) g.fillRect(x, y, 2, 2);
      g.lineJoin = g.lineCap = "round";
      g.beginPath(); LINE.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath();
      g.strokeStyle = "#4a56c8"; g.lineWidth = 17; g.stroke(); g.strokeStyle = "#e9edff"; g.lineWidth = 11; g.stroke();
      if (trail.length > 1) {
        g.beginPath(); trail.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
        g.strokeStyle = "#ff7f45"; g.lineWidth = 5; g.stroke();
      }
      // Sai số theo thời gian
      g.strokeStyle = "#48539e"; g.lineWidth = 2; g.beginPath(); g.moveTo(290, 262); g.lineTo(610, 262); g.stroke();
      g.beginPath(); errs.forEach((e, i) => { const x = 610 - (errs.length - 1 - i) * 2, y = 262 + Math.max(-48, Math.min(48, e * 1.5)); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.strokeStyle = "#35dcff"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#b9c4f0"; g.font = "500 19px system-ui, sans-serif"; g.textAlign = "center"; g.fillText("Độ lệch khỏi vạch", 450, 344);

      g.save(); g.translate(bot.x, bot.y); g.rotate(bot.th);
      g.fillStyle = "#05081c"; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(-20, s * 23 - 7, 28, 14, 4); g.fill(); }
      g.fillStyle = "#2b5cff"; g.beginPath(); g.roundRect(-26, -19, 58, 38, 9); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(-15, -11, 22, 22, 4); g.fill();
      g.fillStyle = "#dfe3ec"; for (const s of [-1, 1]) { g.beginPath(); g.arc(28, s * 9, 7, 0, 7); g.fill(); }
      g.restore();
    };
    redo.current = () => { bot = place(20); trail = []; errs = []; wait = 0; draw(); };

    const loop = (ms: number) => {
      raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0;
      const dt = Math.max(0.001, Math.min((ms - last) / 1000, 0.05)); last = ms;
      if (wait > 0) { wait -= dt; if (wait <= 0) redo.current(); return; }
      let ok = true;
      for (let i = 0; i < 4 && ok; i++) ok = step(bot, gain.current.kp, gain.current.kd, dt / 4);
      trail.push({ x: bot.x, y: bot.y }); if (trail.length > 210) trail.shift();
      errs.push(bot.err); if (errs.length > 160) errs.shift();
      if (!ok) { wait = 1.3; setNote("Mất vạch, khởi động lại"); }
      else if (++tick % 24 === 0) {
        setNote(NOTES[judge(errs.slice(-150))]);
      }
      draw();
    };
    const wake = () => { if (seen && !raf && !still && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
    const ro = new ResizeObserver(size);
    eye.observe(c); ro.observe(c.parentElement!); size();
    document.addEventListener("visibilitychange", wake);
    return () => { cancelAnimationFrame(raf); eye.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", wake); };
  }, []);

  return (
    <div className="follower">
      <canvas ref={canvas} role="img" aria-label="Mô phỏng robot dò line chạy trên vạch đen" />
      <div className="gains">
        <label htmlFor="kp">Kp: phản ứng theo độ lệch <b>{kp.toFixed(1)}</b><input id="kp" type="range" min={0} max={10} step={0.1} value={kp} onChange={(e) => setKp(+e.target.value)} /></label>
        <label htmlFor="kd">Kd: dập dao động <b>{kd.toFixed(1)}</b><input id="kd" type="range" min={0} max={10} step={0.1} value={kd} onChange={(e) => setKd(+e.target.value)} /></label>
        <p role="status">{note}</p>
        <button className="btn line" onClick={() => { setKp(START.kp); setKd(START.kd); redo.current(); }}>Đặt lại</button>
      </div>
    </div>
  );
}
