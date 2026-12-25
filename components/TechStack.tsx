"use client";

import { useRef, useState } from "react";
import { STACK } from "@/lib/content";
import Go from "./Go";
import { ICONS } from "./icons";
import Logo from "./Logo";

/** Bên trái là sáu lớp xếp chồng, bên phải là công nghệ của lớp đang chọn. */
export default function TechStack() {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (i: number) => { const n = (i + STACK.length) % STACK.length; setAt(n); tabs.current[n]?.focus(); };
  return (
    <div className="tech" style={{ "--c": STACK[at].hue } as React.CSSProperties}>
      <div className="slabs" role="tablist" aria-label="Các lớp công nghệ" aria-orientation="vertical">
        {STACK.map((l, i) => (
          <button
            key={l.name} role="tab" id={`lop-${i}`} aria-selected={i === at} aria-controls={`lop-nd-${i}`} tabIndex={i === at ? 0 : -1} ref={(n) => { tabs.current[i] = n; }}
            style={{ "--c": l.hue, zIndex: STACK.length - i } as React.CSSProperties} onClick={() => setAt(i)}
            onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } }}
          >
            <svg viewBox="0 0 200 112" aria-hidden="true">
              <path className="side" d="M4 48v14l96 46 96-46V48l-96 46z" /><path className="lid" d="M100 2l96 46-96 46L4 48z" />
              <path className="mark" d={ICONS[l.icon]} transform="matrix(1.75 .84 -1.75 .84 100 27.8)" />
            </svg>
            <span><b>{l.name}</b><small>{l.groups.reduce((n, g) => n + g.items.length, 0)} công nghệ</small></span>
          </button>
        ))}
      </div>
      <div className="deck">
        {STACK.map((l, i) => (
          <div key={l.name} className="shelves" role="tabpanel" id={`lop-nd-${i}`} aria-labelledby={`lop-${i}`} data-on={i === at ? "1" : "0"} style={{ "--c": l.hue } as React.CSSProperties}>
            <header><p>{l.note}</p><Go to="#dich-vu" topic="dich-vu" value={l.domain}>Dịch vụ liên quan</Go></header>
            {l.groups.map((g) => (
              <section key={g.group}><h3>{g.group}</h3><ul>{g.items.map((t) => <li key={t}><Logo name={t} />{t}</li>)}</ul></section>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
