"use client";

import { useEffect, useRef, useState } from "react";
import { DOMAINS, FLOWS, LAYERS } from "@/lib/content";
import { send } from "@/lib/link";
import { ICONS } from "./icons";

const HUE = Object.fromEntries(DOMAINS.map((d) => [d.id, d.hue]));
type Wire = { key: string; d: string; from: string; to: string };

// Mọi đoạn nối có trong FLOWS, mỗi đoạn vẽ một lần
const EDGES = [...new Set(FLOWS.flatMap((f) => f.path.slice(1).flatMap((to, i) => f.path[i].flatMap((a) => to.map((b) => `${a}>${b}`)))))];

export default function Ecosystem() {
  const [at, setAt] = useState(0);
  const [wires, setWires] = useState<Wire[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const picked = useRef(false), hold = useRef(false);
  const flow = FLOWS[at];
  const lit = new Set(flow.path.flat());
  const linked = (e: string) => { const [a, b] = e.split(">"); return flow.path.some((p, i) => p.includes(a) && flow.path[i + 1]?.includes(b)); };

  // Dây nối đo từ vị trí thật của các nút nên đúng ở mọi cỡ màn hình
  useEffect(() => {
    const root = box.current!;
    const draw = () => {
      const at = (id: string) => { const n = root.querySelector<HTMLElement>(`[data-node="${id}"]`)!; let x = 0, y = 0, e: HTMLElement | null = n; while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; } return { x, y, w: n.offsetWidth, h: n.offsetHeight }; };
      const down = getComputedStyle(root).gridTemplateColumns.split(" ").length === 1;
      setWires(EDGES.map((key) => {
        const [a, b] = key.split(">"), p = at(a), q = at(b);
        if (down) { const x = p.x + p.w / 2, y = p.y + p.h, X = q.x + q.w / 2, Y = q.y, m = (y + Y) / 2; return { key, from: a, to: b, d: `M${x} ${y}C${x} ${m} ${X} ${m} ${X} ${Y}` }; }
        const x = p.x + p.w, y = p.y + p.h / 2, X = q.x, Y = q.y + q.h / 2, m = (x + X) / 2;
        return { key, from: a, to: b, d: `M${x} ${y}C${m} ${y} ${m} ${Y} ${X} ${Y}` };
      }));
    };
    const ro = new ResizeObserver(draw);
    ro.observe(root);
    document.fonts.ready.then(draw);
    let seen = false;
    const eye = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.35 });
    eye.observe(root);
    const id = matchMedia("(prefers-reduced-motion: reduce)").matches ? undefined : setInterval(() => { if (seen && !picked.current && !hold.current && !document.hidden) setAt((n) => (n + 1) % FLOWS.length); }, 5200);
    return () => { ro.disconnect(); eye.disconnect(); clearInterval(id); };
  }, []);

  const c = HUE[LAYERS[1].nodes.find((n) => lit.has(n.id))!.domain];
  return (
    <div className="eco" style={{ "--c": c } as React.CSSProperties} onPointerEnter={(e) => { if (e.pointerType === "mouse") hold.current = true; }} onPointerLeave={() => (hold.current = false)}>
      <div className="flows" role="group" aria-label="Tình huống ứng dụng">
        {FLOWS.map((f, i) => <button key={f.name} aria-pressed={i === at} onClick={() => { picked.current = true; setAt(i); }}>{f.name}</button>)}
      </div>
      <div className="map" ref={box}>
        <svg aria-hidden="true">
          {wires.map((w) => <path key={w.key} d={w.d} className="wire" />)}
          {wires.filter((w) => linked(w.key)).map((w) => <g key={`${at}${w.key}`}><path d={w.d} className="halo" /><path d={w.d} className="hot" pathLength={100} /><path d={w.d} className="spark" pathLength={100} /></g>)}
        </svg>
        {LAYERS.map((l) => (
          <div className="layer" key={l.name}>
            <h3>{l.name}</h3>
            {l.nodes.map((n) => (
              <a key={n.id} href="#dich-vu" data-node={n.id} data-on={lit.has(n.id) ? "1" : "0"} style={{ "--c": HUE[n.domain] } as React.CSSProperties} onClick={() => send("dich-vu", n.domain)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[n.id]} /></svg><span>{n.name}</span>
              </a>
            ))}
          </div>
        ))}
      </div>
      <p className="tale" key={at}>{flow.body}</p>
    </div>
  );
}
