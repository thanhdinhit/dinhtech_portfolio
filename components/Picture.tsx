"use client";

import { DOMAINS, type Pictured } from "@/lib/content";
import { asset } from "@/lib/paths";
import { ICONS } from "./icons";
import { SCENES } from "./Scenes";

/** Hình của một thẻ: ảnh thật, hình minh hoạ có sẵn, hoặc hình tạo từ biểu tượng. */
export default function Picture({ item, alt }: { item: Pictured; alt: string }) {
  if (item.image) return <img src={asset(item.image)} alt={alt} loading="lazy" decoding="async" />;
  const Scene = item.scene ? SCENES[item.scene] : undefined;
  return Scene ? <Scene /> : <Cover seed={item.id} icon={item.icon || "tool"} />;
}

/** Con chip mang biểu tượng, đường mạch toả ra bốn phía. Cùng một `seed` luôn cho cùng một hình. */
function Cover({ seed, icon }: { seed: string; icon: string }) {
  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const pins = [-2, -1, 0, 1, 2], lines: { d: string; x: number; y: number }[] = [];
  for (const [ux, uy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) for (const k of pins) {
    // Chân ngoài rẽ trước, chân trong rẽ sau, nên các đường không cắt nhau
    const side = ux !== 0, from = 58, run = (side ? 14 : 8) + (2 - Math.abs(k)) * (side ? 24 : 12), turn = Math.abs(k) * (side ? 17 : 34), rest = side ? 60 + rnd() * 170 : 16 + rnd() * 40;
    const a = from + run, b = a + turn, c = b + rest, s = k * 19, t = s + Math.sign(k) * turn;
    const at = (along: number, across: number) => (side ? [320 + ux * along, 160 + across] : [320 + across, 160 + uy * along]);
    const p = [at(from, s), at(a, s), at(b, t), at(c, t)].map((q) => q.map((v) => +v.toFixed(1)));
    lines.push({ d: `M${p.map((q) => q.join(" ")).join("L")}`, x: p[3][0], y: p[3][1] });
  }
  return (
    <svg className="cover" viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ "--c": DOMAINS.find((d) => d.id === icon)?.hue ?? "#35dcff" } as React.CSSProperties}>
      {lines.map((l, i) => <g key={i}><path d={l.d} />{i % 3 === 1 && <path d={l.d} className="run" pathLength={100} style={{ animationDelay: `${-i * 0.37}s` }} />}<circle cx={l.x} cy={l.y} r="4.5" /></g>)}
      <rect x="262" y="102" width="116" height="116" rx="18" />
      <path className="mark" d={ICONS[icon] ?? ICONS.tool} transform="translate(284 124) scale(3)" />
    </svg>
  );
}
