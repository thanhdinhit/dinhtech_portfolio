"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SAMPLES } from "@/lib/content";

const KEYWORDS = new Set(
  ("constexpr int bool void if else for while return true false const uint32_t String float char using var new await async private public object export function import from def class in and or not None True False " +
    "THEN ELSIF END_IF IF AND OR NOT TRUE FALSE SELECT FROM WHERE GROUP BY ORDER FILTER AS INTERVAL number string null final").split(" "),
);
const TOKEN = /(\/\/.*|#(?=\s).*|--.*|\(\*[\s\S]*?\*\))|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(T#\w+|\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)/g;

function paint(code: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const word = m[4] ?? m[5];
    const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "n" : KEYWORDS.has(word) ? "k" : m[4] ? "f" : "";
    if (!cls) continue;
    out.push(code.slice(last, m.index), <i key={m.index} className={cls}>{m[0]}</i>);
    last = m.index + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

export default function CodeDemo() {
  const [tab, setTab] = useState(0);
  const [wet, setWet] = useState(47);
  const [pump, setPump] = useState(false);
  const held = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const code = useMemo(() => paint(SAMPLES[tab].code), [tab]);

  // Đất khô dần, bơm chạy thì ẩm lên. Cùng ngưỡng 35 và 60 như trong các đoạn mã.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const eye = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    eye.observe(box.current!);
    const id = setInterval(() => {
      if (seen && !held.current && !document.hidden) setPump((p) => { setWet((w) => Math.max(0, Math.min(100, w + (p ? 0.9 : -0.45)))); return p; });
    }, 100);
    return () => { clearInterval(id); eye.disconnect(); };
  }, []);
  useEffect(() => { if (wet < 35) setPump(true); else if (wet > 60) setPump(false); }, [wet]);

  const pick = (i: number) => { setTab(i); tabs.current[i]?.focus(); };
  const droop = Math.max(0, (45 - wet) / 45) * 26;

  return (
    <div className="demo" ref={box}>
      <div className="code">
        <div className="tabs" role="tablist" aria-label="Ngôn ngữ lập trình">
          {SAMPLES.map((s, i) => (
            <button
              key={s.lang} role="tab" id={`tab-${i}`} aria-selected={i === tab} aria-controls="code-panel" tabIndex={i === tab ? 0 : -1}
              ref={(n) => { tabs.current[i] = n; }}
              onClick={() => setTab(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") pick((i + 1) % SAMPLES.length);
                if (e.key === "ArrowLeft") pick((i + SAMPLES.length - 1) % SAMPLES.length);
              }}
            >{s.lang}</button>
          ))}
        </div>
        <div role="tabpanel" id="code-panel" aria-labelledby={`tab-${tab}`}>
          <p>{SAMPLES[tab].where}</p>
          <pre tabIndex={0}><code>{code}</code></pre>
        </div>
      </div>

      <div className="plant">
        <svg viewBox="0 0 420 360" role="img" aria-label={`Chậu cây, độ ẩm đất ${Math.round(wet)}%, ${pump ? "bơm đang chạy" : "bơm nghỉ"}`}>
          <rect y="292" width="420" height="68" fill="#0f4a48" />
          {/* thùng nước và ống dẫn */}
          <path d="M344 236V96q0-16-16-16H232q-16 0-16 16v16" fill="none" stroke="#5e7c9d" strokeWidth="13" />
          <path d="M344 236V96q0-16-16-16H232q-16 0-16 16v16" fill="none" stroke="#a7c4de" strokeWidth="5" />
          <rect x="296" y="206" width="96" height="100" rx="10" fill="#2b5cff" /><rect x="296" y="206" width="22" height="100" rx="10" fill="#6d95ff" />
          <g className={pump ? "impeller on" : "impeller"}><circle cx="344" cy="256" r="26" fill="#fff" /><path d="M344 256q-4-22 10-22 6 12-10 22q22-4 22 10-12 6-22-10q4 22-10 22-6-12 10-22q-22 4-22-10 12-6 22 10" fill="#ff7f45" /></g>
          {/* cây */}
          <g className="leaves">
            <path d="M206 236q-4-60 2-98" fill="none" stroke="#2f7a3a" strokeWidth="8" strokeLinecap="round" />
            {[[206, 208, -1, 1], [207, 196, 1, 1.05], [205, 170, -1, 0.9], [207, 158, 1, 0.85], [208, 142, -1, 0.6], [208, 140, 1, 0.62]].map(([x, y, s, k], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${s * droop}) scale(${s * k} ${k})`}>
                <path d="M0 0C18-44 62-52 92-40 84-8 40 12 0 0Z" fill="#3f9a48" /><path d="M0 0C30-14 60-26 92-40 84-8 40 12 0 0Z" fill="#2f7f3b" />
              </g>
            ))}
          </g>
          {/* chậu cắt ngang thấy đất */}
          <path d="M118 228h176l-20 92q-2 10-12 10H150q-10 0-12-10Z" fill="#ff7f45" />
          <path d="M132 240h148l-15 72q-1 6-8 6H155q-7 0-8-6Z" fill="#8a5a3a" />
          <clipPath id="soil"><path d="M132 240h148l-15 72q-1 6-8 6H155q-7 0-8-6Z" /></clipPath>
          <g clipPath="url(#soil)"><rect x="120" y="240" width="172" height="80" fill="#4a2c1c" style={{ transform: `translateY(${(1 - wet / 100) * 80}px)` }} /></g>
          <rect x="108" y="216" width="196" height="22" rx="6" fill="#ff9440" />
          {/* cảm biến */}
          <path d="M160 196h26v62l-7 26-6-14-6 14-7-26Z" fill="#fff" stroke="#c4cde6" strokeWidth="2" /><rect x="164" y="201" width="18" height="16" rx="2" fill="#2b5cff" />
          {[0, 1, 2].map((i) => <path key={i} className={pump ? "drop on" : "drop"} style={{ animationDelay: `${i * 0.25}s` }} d="M216 118c6 9 8 13 8 17a8 8 0 0 1-16 0c0-4 2-8 8-17Z" fill="#2f8fe6" />)}
        </svg>
        <div className="soil">
          <output htmlFor="wet"><b>{Math.round(wet)}%</b> {pump ? "Bơm đang hoạt động" : "Bơm đang nghỉ"}</output>
          <label htmlFor="wet">Điều chỉnh độ ẩm đất</label>
          <input
            id="wet" type="range" min={0} max={100} value={Math.round(wet)}
            onChange={(e) => setWet(+e.target.value)}
            onPointerDown={() => (held.current = true)} onPointerUp={() => (held.current = false)} onPointerCancel={() => (held.current = false)}
          />
          <div className="marks" aria-hidden="true"><span style={{ left: "35%" }}>35 bật</span><span style={{ left: "60%" }}>60 tắt</span></div>
        </div>
      </div>
    </div>
  );
}
