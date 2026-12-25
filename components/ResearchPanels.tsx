"use client";

import { useState } from "react";
import { RESEARCH } from "@/lib/content";

const HUES = ["#35dcff", "#5b9dff", "#b07bff", "#2ff0b0", "#ffc766", "#ff7f9f"];

/** Hình nét sáng cho từng tấm, khung 200x200, cùng thứ tự với RESEARCH */
const ART = [
  // mũ tốt nghiệp trên bo mạch
  <><path d="M100 46L20 82l80 36 80-36Z" /><path d="M54 98v36c26 20 66 20 92 0V98" /><path d="M180 82v44" /><circle cx="180" cy="134" r="8" /><path d="M20 164h34l14-14h30M180 170h-40l-14-14h-20M100 118v60" /><circle cx="14" cy="164" r="5" /><circle cx="186" cy="170" r="5" /><circle cx="100" cy="184" r="5" /></>,
  // đồ thị thực nghiệm
  <><path d="M26 20v154h154" /><path d="M26 140C60 136 66 70 94 78s26 62 48 40 20-70 38-76" /><path d="M26 96h12M26 58h12M70 174v-10M114 174v-10M158 174v-10" /><circle cx="94" cy="78" r="7" /><circle cx="142" cy="118" r="7" /><circle cx="180" cy="42" r="7" /></>,
  // nguyên tử
  <><ellipse cx="100" cy="100" rx="86" ry="32" /><ellipse cx="100" cy="100" rx="86" ry="32" transform="rotate(60 100 100)" /><ellipse cx="100" cy="100" rx="86" ry="32" transform="rotate(120 100 100)" /><circle cx="100" cy="100" r="13" /><circle cx="186" cy="100" r="6" /><circle cx="57" cy="26" r="6" /><circle cx="57" cy="174" r="6" /></>,
  // kính hiển vi
  <><path d="M84 26h34v70H84zM90 96h22v16H90zM92 14h18v12H92z" /><path d="M118 46c44 6 58 88 8 118M40 176h124M62 130h72M76 146h44M62 176v-12h84v12" /><circle cx="101" cy="122" r="3" /></>,
  // cúp
  <><path d="M62 24h76v50c0 26-16 44-38 44S62 100 62 74Z" /><path d="M62 38H30c0 34 12 50 36 52M138 38h32c0 34-12 50-36 52M100 118v30M70 172h60l-8-24H78Z" /><path d="M100 42l8 17 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2Z" /></>,
  // tên lửa
  <><path d="M100 12c30 24 38 70 30 112H70c-8-42 0-88 30-112Z" /><circle cx="100" cy="66" r="15" /><path d="M70 92L42 126l4 28 26-20M130 92l28 34-4 28-26-20M84 138l-8 38 24-18 24 18-8-38" /></>,
];

/** Tách tên thành hai dòng đều nhau trên thẻ: "Đồ án" / "tốt nghiệp" */
const halves = (name: string) => { const w = name.split(" "), k = Math.ceil(w.length / 2); return [w.slice(0, k).join(" "), w.slice(k).join(" ")]; };

/** Hàng thẻ ngang, thẻ đang chọn liền với phần nội dung bên dưới. Trên điện thoại thành danh sách gấp mở. */
export default function ResearchPanels() {
  const [at, setAt] = useState(0);
  return (
    <div className="levels" style={{ "--n": RESEARCH.length } as React.CSSProperties}>
      {RESEARCH.map((r, i) => {
        const open = i === at, [a, b] = halves(r.name);
        return (
          <article key={r.name} data-open={open ? "1" : "0"} style={{ "--c": HUES[i % HUES.length] } as React.CSSProperties}>
            <h3>
              <button aria-expanded={open} aria-controls={`cap-${i}`} onClick={() => setAt(i)} onFocus={() => setAt(i)} onPointerEnter={(e) => e.pointerType === "mouse" && innerWidth >= 900 && setAt(i)}>
                <svg viewBox="0 0 200 200" aria-hidden="true">{ART[i % ART.length]}</svg>
                <span><span>{a}</span> <span>{b}</span></span>
              </button>
            </h3>
            <div id={`cap-${i}`} className="inside" aria-hidden={!open}>
              <div>
                <p>{r.who}</p>
                <ul>{r.topics.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <svg viewBox="0 0 200 200" aria-hidden="true">{ART[i % ART.length]}</svg>
            </div>
          </article>
        );
      })}
    </div>
  );
}
