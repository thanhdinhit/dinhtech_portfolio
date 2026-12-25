"use client";

import { useEffect, useRef } from "react";
import { COURSES, DOMAINS, STACK } from "@/lib/content";

// Mọi con số đều đếm trực tiếp từ thư mục data/
const FIGURES: [number, string][] = [
  [DOMAINS.length, "lĩnh vực chuyên môn"],
  [DOMAINS.reduce((n, d) => n + d.groups.reduce((k, g) => k + g.items.length, 0), 0), "hạng mục công việc"],
  [STACK.reduce((n, l) => n + l.groups.reduce((k, g) => k + g.items.length, 0), 0), "công nghệ, công cụ"],
  [COURSES.length, "chương trình đào tạo"],
];

export default function Stats() {
  const root = useRef<HTMLDListElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const nodes = [...root.current!.querySelectorAll("dd")];
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      eye.disconnect();
      const t0 = performance.now();
      const run = (t: number) => {
        const k = Math.min(1, Math.max(0, (t - t0) / 1400)), f = 1 - (1 - k) ** 4;
        nodes.forEach((n, i) => (n.textContent = String(Math.round(FIGURES[i][0] * f))));
        if (k < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    }, { threshold: 0.4 });
    eye.observe(root.current!);
    return () => { eye.disconnect(); cancelAnimationFrame(raf); nodes.forEach((n, i) => (n.textContent = String(FIGURES[i][0]))); };
  }, []);
  return <dl className="stats" ref={root}>{FIGURES.map(([n, t]) => <div key={t}><dd>{n}</dd><dt>{t}</dt></div>)}</dl>;
}
