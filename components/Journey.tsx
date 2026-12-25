"use client";

import { useEffect, useRef, useState } from "react";
import { HERO, SKILLS } from "@/lib/content";
import type { BoardScene } from "./board/scene";
import Go from "./Go";

/** Độ cao dây dẫn của từng nhãn trên bo mạch, để các nhãn không đè nhau. */
const LIFT = [34, 74, 60, 62, 46, 84, 40, 40, 52];

export default function Journey() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLAnchorElement | null)[]>([]);
  const [state, setState] = useState<"wait" | "ready" | "off">("wait");

  useEffect(() => {
    let scene: BoardScene | null = null;
    let dead = false;
    let seen = true;
    let centers: number[] = [], start = 0; // đầu phần 3D tính từ đầu trang, đo một lần để không phải đo lại mỗi khung
    let text = { left: 0, right: 0, top: 0, bottom: 0 }; // khung chữ mở đầu, nhãn 3D không được đè lên
    const el = root.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measure = () => {
      const top = el.getBoundingClientRect().top;
      start = top + scrollY;
      const t = el.querySelector(".hero > div")!.getBoundingClientRect();
      text = { left: t.left, right: t.right, top: t.top + scrollY, bottom: t.bottom + scrollY };
      centers = [...el.querySelectorAll<HTMLElement>("[data-shot]")].map((n) => {
        const r = n.getBoundingClientRect();
        return r.top - top + r.height / 2;
      });
      onScroll();
    };
    const onScroll = () => {
      if (!scene || !seen || !centers.length) return;
      const y = innerHeight / 2 + scrollY - start;
      let i = 0;
      while (i < centers.length - 2 && y > centers[i + 1]) i++;
      scene.setProgress(i + (y - centers[i]) / (centers[i + 1] - centers[i]));
    };
    const onMove = (e: PointerEvent) => scene?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    const sync = () => scene?.setRunning(seen && !document.hidden);
    const onResize = () => { scene?.resize(); measure(); };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; onScroll(); sync(); });

    (async () => {
      try {
        const font = getComputedStyle(document.documentElement).getPropertyValue("--display").trim() || "sans-serif";
        const [{ createBoardScene }] = await Promise.all([
          import("./board/scene"),
          document.fonts.load(`700 24px ${font}`, "DinhTech Trạm điều khiển").catch(() => []),
          document.fonts.load(`500 24px ${font}`, "Nhiệt độ").catch(() => []),
        ]);
        if (dead) return;
        scene = createBoardScene(canvas.current!, {
          font,
          still,
          tones: [HERO, ...SKILLS],
          onTint: (css) => el.style.setProperty("--tint", css),
          onLabels: (list) => list.forEach((p, i) => {
            const n = labels.current[i];
            if (!n) return;
            const over = p.x > text.left - 90 && p.x < text.right + 90 && p.y + scrollY > text.top - 10 && p.y + scrollY < text.bottom + 80;
            const on = p.on && !over && p.x < innerWidth - 24;
            if (!on && n.dataset.on === "0") return;
            n.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
            n.dataset.on = on ? "1" : "0";
          }),
        });
        setState("ready");
        measure();
        sync();
      } catch (err) {
        console.warn("Không dựng được cảnh 3D, dùng hình tĩnh.", err);
        if (!dead) setState("off");
      }
    })();

    eye.observe(el);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", sync);
    return () => {
      dead = true;
      eye.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", sync);
      scene?.dispose();
    };
  }, []);

  return (
    <section className="journey" id="top" ref={root} data-3d={state}>
      <div className="stage">
        <Poster />
        <canvas ref={canvas} aria-hidden="true" />
        <div className="scrim" />
        <nav className="pins" aria-label="Các phần trên bo mạch">
          {SKILLS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} ref={(n) => { labels.current[i] = n; }} data-on="0" style={{ "--lift": `${LIFT[i]}px`, "--c": s.hue } as React.CSSProperties}>
              <span>{s.label}</span>
            </a>
          ))}
        </nav>
      </div>

      <div className="copy">
        <header className="hero" data-shot>
          <div>
            <h1 aria-label={`${HERO.lead} ${HERO.shine}`}>
              <span aria-hidden="true">{HERO.lead.split(" ").map((w, i) => <i key={i} style={{ animationDelay: `${i * 0.08}s` }}>{w} </i>)}</span>
              <em aria-hidden="true">{HERO.shine}</em>
            </h1>
            <p>{HERO.body}</p>
            <p className="acts">
              <a className="btn glow" href="#lien-he">Khởi động dự án</a>
              <a className="btn line" href="#du-an">Xem dự án</a>
            </p>
          </div>
        </header>

        <div id="nang-luc">
          {SKILLS.map((s) => (
            <article className="skill" id={s.id} key={s.id} data-shot style={{ "--c": s.hue } as React.CSSProperties}>
              <div>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
                <ul>{s.does.map((d) => <li key={d}>{d}</li>)}</ul>
                <Go to="#dich-vu" topic="dich-vu" value={s.id}>Xem chi tiết dịch vụ</Go>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Hình bo mạch tĩnh: hiện trong lúc tải 3D và khi máy không có WebGL. */
function Poster() {
  return (
    <svg className="poster" viewBox="0 0 800 560" aria-hidden="true">
      <g transform="translate(400 300) scale(1 .56) rotate(-38)">
        <rect x="-270" y="-176" width="560" height="380" rx="18" fill="#ffcf7a" />
        <rect x="-280" y="-190" width="560" height="380" rx="18" fill="#12234f" />
        <g fill="none" stroke="#35dcff" strokeWidth="4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <path d={`M-110 ${-130 + i * 10}h20l40 ${40 + i * 4}h20`} />
              <path d={`M50 ${-20 + i * 9}h20l30 ${-50 + i * 4}h20`} />
              <path d={`M${-30 + i * 11} 60v30l${-20 + i * 8} 30v40`} />
            </g>
          ))}
        </g>
        <g fill="#ecc684">{[[-255, -165], [255, -165], [-255, 165], [255, 165]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="13" />)}</g>
        <rect x="-45" y="-40" width="92" height="92" rx="4" fill="#2f343d" />
        <rect x="-222" y="-168" width="104" height="140" rx="4" fill="#dfe3ec" />
        <rect x="106" y="-146" width="96" height="96" rx="4" fill="#2a1c78" />
        <rect x="126" y="-126" width="56" height="56" fill="#b78bff" />
        <rect x="62" y="24" width="176" height="122" rx="6" fill="#2f343d" />
        <rect x="72" y="34" width="156" height="102" fill="#0e1116" /><path d="M80 116q20-46 40-24t40-6 60 8" fill="none" stroke="#35dcff" strokeWidth="5" />
        <rect x="-240" y="28" width="58" height="58" fill="#f2efe8" /><rect x="-172" y="28" width="58" height="58" fill="#f2efe8" />
        <rect x="-240" y="132" width="136" height="36" fill="#12b890" />
      </g>
    </svg>
  );
}
