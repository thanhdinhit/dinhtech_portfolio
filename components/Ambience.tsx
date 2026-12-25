"use client";

import { useEffect, useRef } from "react";

type P = [number, number];
const STEP = 36;
const DIRS: P[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

/** Nền mạch điện chạy sáng sau mọi phần, kèm hiệu ứng đèn theo con trỏ cho các thẻ `.card`. */
export default function Ambience() {
  const base = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = base.current!, b = live.current!, ga = a.getContext("2d")!, gb = b.getContext("2d")!;
    let W = 0, H = 0, nets: { p: P[]; len: number }[] = [], pulses: { k: number; d: number; v: number }[] = [];
    let raf = 0, last = 0, scrolled = 0, on = false, mx = -999, my = -999;
    const hue = [53, 220, 255], goal = [53, 220, 255];

    const build = () => {
      const d = Math.min(devicePixelRatio, 1.25);
      W = innerWidth; H = innerHeight;
      for (const c of [a, b]) { c.width = W * d; c.height = H * d; }
      ga.setTransform(d, 0, 0, d, 0, 0); gb.setTransform(d, 0, 0, d, 0, 0);
      const cols = Math.ceil(W / STEP), rows = Math.ceil(H / STEP), used = new Set<string>();
      nets = [];
      for (let n = 0; n < (W * H) / 26000 + 8; n++) {
        let x = Math.floor(Math.random() * cols), y = Math.floor(Math.random() * rows), dir = Math.floor(Math.random() * 8);
        const p: P[] = [[x, y]];
        let steps = 0;
        for (let s = 0; s < 5; s++) {
          const run = 2 + Math.floor(Math.random() * 5);
          let moved = false;
          for (let i = 0; i < run; i++) {
            const nx = x + DIRS[dir][0], ny = y + DIRS[dir][1];
            if (used.has(`${nx},${ny}`) || nx < -1 || ny < -1 || nx > cols + 1 || ny > rows + 1) break;
            x = nx; y = ny; used.add(`${x},${y}`); moved = true; steps++;
          }
          if (!moved) break;
          p.push([x, y]);
          dir = (dir + (Math.random() < 0.5 ? 1 : 7)) % 8;
        }
        if (steps < 6) continue;
        const q = p.map(([i, j]): P => [i * STEP, j * STEP]);
        nets.push({ p: q, len: q.slice(1).reduce((s, c, i) => s + Math.hypot(c[0] - q[i][0], c[1] - q[i][1]), 0) });
      }
      ga.clearRect(0, 0, W, H);
      ga.strokeStyle = "rgba(190,210,255,.11)"; ga.lineWidth = 1.5; ga.lineJoin = "round";
      for (const n of nets) { trace(ga, n.p); for (const e of [n.p[0], n.p[n.p.length - 1]]) { ga.beginPath(); ga.arc(e[0], e[1], 4.5, 0, 7); ga.stroke(); } }
      pulses = Array.from({ length: Math.min(14, nets.length) }, (_, i) => ({ k: (i * 5) % nets.length, d: Math.random() * 400, v: 110 + Math.random() * 150 }));
    };
    const trace = (g: CanvasRenderingContext2D, p: P[]) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); };
    const at = (n: { p: P[] }, d: number): P => {
      for (let i = 1; i < n.p.length; i++) {
        const s = Math.hypot(n.p[i][0] - n.p[i - 1][0], n.p[i][1] - n.p[i - 1][1]);
        if (d <= s) return [n.p[i - 1][0] + ((n.p[i][0] - n.p[i - 1][0]) * d) / s, n.p[i - 1][1] + ((n.p[i][1] - n.p[i - 1][1]) * d) / s];
        d -= s;
      }
      return n.p[n.p.length - 1];
    };

    const frame = (ms: number) => {
      raf = on && !document.hidden ? requestAnimationFrame(frame) : 0;
      // 30 khung mỗi giây là đủ, và nhường máy cho việc cuộn trang
      if (ms - last < 30 || ms - scrolled < 140) return;
      const dt = Math.max(0, Math.min((ms - last) / 1000, 0.05)); last = ms;
      for (let i = 0; i < 3; i++) hue[i] += (goal[i] - hue[i]) * Math.min(1, dt * 3);
      const c = hue.map(Math.round).join(",");
      gb.clearRect(0, 0, W, H);
      gb.lineCap = gb.lineJoin = "round";
      if (mx > -500) {
        const r = gb.createRadialGradient(mx, my, 0, mx, my, 230);
        r.addColorStop(0, `rgba(${c},.75)`); r.addColorStop(1, `rgba(${c},0)`);
        gb.strokeStyle = r; gb.lineWidth = 1.5;
        for (const n of nets) trace(gb, n.p);
      }
      gb.lineWidth = 2;
      for (const s of pulses) {
        const n = nets[s.k];
        s.d += s.v * dt;
        for (let j = 0; j < 12; j++) {
          const d0 = s.d - j * 8, d1 = d0 - 8;
          if (d1 < 0 || d0 > n.len) continue;
          const p = at(n, d0), q = at(n, d1);
          gb.strokeStyle = `rgba(${c},${(1 - j / 12) * 0.7})`;
          gb.beginPath(); gb.moveTo(p[0], p[1]); gb.lineTo(q[0], q[1]); gb.stroke();
        }
        if (s.d < n.len) {
          const p = at(n, s.d);
          gb.fillStyle = `rgba(${c},.22)`; gb.beginPath(); gb.arc(p[0], p[1], 8, 0, 7); gb.fill();
          gb.fillStyle = "#fff"; gb.beginPath(); gb.arc(p[0], p[1], 2.4, 0, 7); gb.fill();
        } else if (s.d > n.len + 110) { s.d = 0; s.k = Math.floor(Math.random() * nets.length); }
      }
    };
    const wake = () => { if (on && !raf && !still && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    // Phần nào ở giữa màn hình thì nền mang màu của phần đó; tắt khi đang ở cảnh 3D
    const bands = [...document.querySelectorAll<HTMLElement>(".band")];
    const eye = new IntersectionObserver((es) => {
      for (const e of es) (e.target as HTMLElement).dataset.mid = e.isIntersecting ? "1" : "0";
      const now = bands.find((n) => n.dataset.mid === "1");
      on = !!now;
      a.parentElement!.dataset.on = on ? "1" : "0";
      if (now) { const h = getComputedStyle(now).getPropertyValue("--a").trim(); for (let i = 0; i < 3; i++) goal[i] = parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); }
      wake();
    }, { rootMargin: "-49% 0px -49% 0px" });
    bands.forEach((n) => eye.observe(n));
    const far = new IntersectionObserver((es) => es.forEach((e) => ((e.target as HTMLElement).dataset.far = e.isIntersecting ? "0" : "1")), { rootMargin: "120px" });
    bands.forEach((n) => far.observe(n));
    const onScroll = () => { scrolled = performance.now(); };
    addEventListener("scroll", onScroll, { passive: true });

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      const card = (e.target as Element).closest?.<HTMLElement>(".card");
      if (card) { const r = card.getBoundingClientRect(); card.style.setProperty("--mx", `${mx - r.left}px`); card.style.setProperty("--my", `${my - r.top}px`); }
    };
    const out = () => { mx = my = -999; };
    let wait: ReturnType<typeof setTimeout>;
    const size = () => { if (innerWidth === W && Math.abs(innerHeight - H) < 120) return; clearTimeout(wait); wait = setTimeout(build, 150); };
    build();
    addEventListener("resize", size); addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", out); document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(wait); eye.disconnect(); far.disconnect(); removeEventListener("scroll", onScroll);
      removeEventListener("resize", size); removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", out); document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return <div className="circuit" aria-hidden="true"><canvas ref={base} /><canvas ref={live} /></div>;
}
