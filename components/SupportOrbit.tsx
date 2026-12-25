"use client";

import { useEffect, useRef, useState } from "react";
import { SUPPORT } from "@/lib/content";

const HUES = ["#2ff0b0", "#35dcff", "#5b9dff", "#8a96ff", "#c08bff", "#ff7fb8", "#ff9d5c", "#ffd166"];
/** Biểu tượng nét 24x24, cùng thứ tự với SUPPORT */
const ICONS = [
  "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  "M12 7v5l3 2M12 3a9 9 0 109 9M21 4v5h-5",
  "M4 13v-1a8 8 0 0116 0v1M4 13h3v6H5a1 1 0 01-1-1zM20 13h-3v6h2a1 1 0 001-1zM17 19c0 2-2 2-4 2",
  "M3 12h4l2-6 4 13 3-9 1.5 2H21",
  "M7 11V8a5 5 0 0110 0v3M5 11h14v10H5zM12 15v2",
  "M12 20V5M6 11l6-6 6 6M4 21h16",
  "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
  "M12 5L2 9.5 12 14l10-4.5zM6 12v5c3 2.5 9 2.5 12 0v-5",
];
const hue = (i: number) => HUES[i % HUES.length];
const N = SUPPORT.length, C = 300, R = 214;
const spot = (i: number) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; return { x: C + Math.cos(a) * R, y: C + Math.sin(a) * R }; };

export default function SupportOrbit() {
  const [at, setAt] = useState(0);
  const auto = useRef(true), hold = useRef(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const eye = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.3 });
    eye.observe(root.current!);
    const id = setInterval(() => { if (seen && auto.current && !hold.current && !document.hidden) setAt((n) => (n + 1) % N); }, 3600);
    return () => { eye.disconnect(); clearInterval(id); };
  }, []);

  const pick = (i: number) => { auto.current = false; setAt(i); };
  const p = spot(at);
  return (
    <div className="orbit" ref={root} style={{ "--c": hue(at) } as React.CSSProperties} onPointerEnter={(e) => { if (e.pointerType === "mouse") hold.current = true; }} onPointerLeave={() => (hold.current = false)}>
      <div className="dial" aria-hidden="true">
        <svg viewBox="0 0 600 600">
          <defs><radialGradient id="hub"><stop stopColor="#fff" stopOpacity=".95" /><stop offset=".22" stopColor={hue(at)} stopOpacity=".85" /><stop offset="1" stopColor={hue(at)} stopOpacity="0" /></radialGradient></defs>
          <circle cx={C} cy={C} r="286" className="tick" pathLength={360} /><circle cx={C} cy={C} r={R} className="path" />
          {SUPPORT.map((k, i) => { const q = spot(i); return <path key={k.name} d={`M${C} ${C}L${q.x} ${q.y}`} className="spoke" />; })}
          <path d={`M${C} ${C}L${p.x} ${p.y}`} className="beam" key={at} />
          <circle cx={C} cy={C} r="104" fill="url(#hub)" className="heart" />
        </svg>
        <i className="sweep" /><i className="ring" />
        <p className="hub">Hệ thống<br />của bạn</p>
        {SUPPORT.map((k, i) => {
          const q = spot(i);
          return (
            <button key={k.name} tabIndex={-1} aria-pressed={i === at} onClick={() => pick(i)} onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)} style={{ left: `${q.x / 6}%`, top: `${q.y / 6}%`, "--c": hue(i) } as React.CSSProperties}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[i % ICONS.length]} /></svg>
            </button>
          );
        })}
      </div>
      <div className="deck">
        {SUPPORT.map((s, k) => (
          <div className="brief" key={s.name} data-on={k === at ? "1" : "0"}>
            <h3>{s.name}</h3>
            <p>{s.body}</p>
            <ul>{s.items.map((t, i) => <li key={t} style={{ animationDelay: `${120 + i * 80}ms` }}>{t}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="names">
        {SUPPORT.map((k, i) => <button key={k.name} aria-pressed={i === at} style={{ "--c": hue(i) } as React.CSSProperties} onClick={() => pick(i)}>{k.name}</button>)}
      </div>
    </div>
  );
}
