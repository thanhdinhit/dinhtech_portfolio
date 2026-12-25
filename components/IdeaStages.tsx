"use client";

import { useEffect, useRef, useState } from "react";
import { STAGES } from "@/lib/content";

const W = 1200, H = 520;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export default function IdeaStages() {
  const [v, setV] = useState(1.56);
  const auto = useRef(true);
  const box = useRef<HTMLDivElement>(null);

  // Tự chạy một vòng cho tới khi người xem chạm vào
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, last = 0, seen = false, t = 1.9;
    const loop = (ms: number) => {
      raf = seen && auto.current ? requestAnimationFrame(loop) : 0;
      t = (t + Math.max(0, Math.min((ms - last) / 1000, 0.05)) / 2.6) % 4.2; last = ms;
      // Mỗi chặng dừng một nhịp rồi mới quét sang chặng sau; cuối vòng quét ngược về phác thảo
      if (t < 3) { const f = clamp(((t % 1) - 0.4) / 0.6); setV(Math.floor(t) + f * f * (3 - 2 * f)); }
      else setV(3 * (1 - clamp((t - 3.7) / 0.5)));
    };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && auto.current) { last = performance.now(); raf = requestAnimationFrame(loop); } });
    eye.observe(box.current!);
    return () => { cancelAnimationFrame(raf); eye.disconnect(); };
  }, []);

  const set = (n: number) => { auto.current = false; setV(n); };
  const cut = (k: number) => clamp(v - (k - 1)) * W;
  const edge = v % 1 > 0.002 && v < 3 ? (v % 1) * W : -9;
  const at = Math.min(3, Math.round(v));

  return (
    <div className="idea" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Thiết bị đo không khí ở chặng ${STAGES[at].name.toLowerCase()}`}>
        <defs>
          {[1, 2, 3].map((k) => <clipPath id={`cut${k}`} key={k}><rect width={cut(k)} height={H} /></clipPath>)}
          <radialGradient id="room" cx=".5" cy=".38" r=".7"><stop stopColor="#5b45e8" /><stop offset="1" stopColor="#100c3f" /></radialGradient>
          <linearGradient id="shell" x2=".7" y2="1"><stop stopColor="#ffffff" /><stop offset="1" stopColor="#c3cdf7" /></linearGradient>
          <linearGradient id="ring" x2="1" y2="1"><stop stopColor="#4ff5d8" /><stop offset="1" stopColor="#8f6bff" /></linearGradient>
          <pattern id="mm" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#2c5fe6" /></pattern>
        </defs>

        {/* Phác thảo */}
        <rect width={W} height={H} fill="#eef2ff" />
        <g fill="none" stroke="#2a3780" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M524 113C590 106 640 109 678 112C724 115 739 136 741 182C744 240 741 292 738 328C735 374 715 389 670 392C618 395 570 392 522 390C478 388 463 370 461 322C457 270 459 220 463 174C467 131 484 116 530 111" />
          <path d="M512 118C580 110 650 107 690 116C730 126 738 150 737 200C738 262 743 300 733 340C722 384 700 388 660 389C600 391 550 397 508 385C470 374 466 350 464 300" strokeWidth="1.8" opacity=".6" />
          <path d="M690 246C692 300 652 340 602 341C548 342 510 302 509 250C508 198 548 158 601 157C656 157 692 196 688 256" /><path d="M684 230C676 182 640 160 596 162C540 166 512 210 515 258" strokeWidth="1.8" opacity=".6" />
          <path d="M560 366h82M572 376h60" />
          <path d="M762 92C780 70 812 68 832 88M774 106C786 92 806 91 820 103M786 119C792 113 801 113 807 118" />
          <path d="M452 408C420 420 392 432 372 452M372 452l20-2M372 452l8-18" /><path d="M770 300C800 296 820 292 846 282M846 282l-18-3M846 282l-12 13" />
          <path d="M210 150h110v72H210ZM210 222l-18 26h146l-18-26" strokeWidth="2.4" opacity=".55" /><path d="M930 330c0-60 100-60 100 0v66H930Z" strokeWidth="2.4" opacity=".55" />
        </g>
        <g className="hand" fill="#2a3780"><text x="600" y="240" textAnchor="middle" fontSize="33">bụi mịn?</text><text x="600" y="282" textAnchor="middle" fontSize="33">vui / buồn</text><text x="856" y="284" fontSize="30">để bàn, nhìn là hiểu</text><text x="196" y="482" fontSize="30">pin dùng cả tuần?</text><text x="850" y="100" fontSize="30">báo về điện thoại</text></g>

        {/* Thiết kế */}
        <g clipPath="url(#cut1)">
          <rect width={W} height={H} fill="#1144cf" /><rect width={W} height={H} fill="url(#mm)" />
          <g fill="none" stroke="#e4edff" strokeWidth="2.4">
            <rect x="460" y="110" width="280" height="280" rx="64" /><rect x="472" y="122" width="256" height="256" rx="54" strokeWidth="1.2" /><circle cx="600" cy="250" r="92" /><circle cx="600" cy="250" r="82" strokeWidth="1.2" />
            <path d="M560 366h80M560 374h80" strokeWidth="1.6" /><path d="M600 84V416M434 250H766" strokeWidth="1.1" strokeDasharray="16 5 3 5" />
            <g strokeWidth="1.3"><path d="M460 100V58M740 100V58M460 68H740M450 110H408M450 390H408M418 110V390" /><path d="M460 68l12-4v8ZM740 68l-12-4v8ZM418 110l-4 12h8ZM418 390l-4-12h8Z" fill="#e4edff" /></g>
            <path d="M900 110h54q34 0 34 34v212q0 34-34 34h-54Z" /><path d="M916 128h40v244h-40Z" strokeWidth="1.3" strokeDasharray="7 5" /><path d="M900 390l-26 22h40" />
            <rect x="180" y="130" width="120" height="84" rx="6" /><circle cx="240" cy="172" r="28" strokeWidth="1.5" /><circle cx="240" cy="172" r="8" strokeWidth="1.5" /><rect x="180" y="290" width="120" height="56" rx="10" /><path d="M300 306h9v24h-9" />
            <path d="M300 172h100M300 318h100" strokeWidth="1.1" strokeDasharray="4 4" />
          </g>
          <g className="t" fill="#e4edff" fontSize="19"><text x="600" y="60" textAnchor="middle">84 mm</text><text x="944" y="92" textAnchor="middle">32 mm</text><text x="180" y="118">Cảm biến PM2.5</text><text x="180" y="374">Pin 2.000 mAh</text></g>
        </g>

        {/* Nguyên mẫu */}
        <g clipPath="url(#cut2)">
          <rect width={W} height={H} fill="#3a3796" /><path d="M0 430H1200V520H0Z" fill="#2c2a7a" />
          <path d="M478 402h280q10-6 10-20V170" fill="none" stroke="#211f63" strokeWidth="16" opacity=".6" />
          <rect x="460" y="110" width="280" height="280" rx="64" fill="#e8eeff" /><rect x="476" y="126" width="248" height="248" rx="50" fill="#0c1838" />
          <g fill="none" stroke="#35dcff" strokeWidth="3">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M572 ${184 + i * 9}h${22 + i * 3}l26 ${26 + i * 2}h34`} />)}{[0, 1, 2, 3].map((i) => <path key={i} d={`M${518 + i * 10} 238v${22 + i * 4}l22 24v26`} />)}<path d="M640 300v26l-20 20h-70" strokeWidth="6" /></g>
          <rect x="500" y="150" width="72" height="88" rx="3" fill="#dde5fb" /><path d="M508 158h56" stroke="#35dcff" strokeWidth="6" strokeDasharray="8 5" /><text className="t" x="536" y="204" textAnchor="middle" fontSize="14" fill="#1c2545">ESP32</text>
          <rect x="646" y="206" width="54" height="54" rx="3" fill="#141a3f" /><rect x="524" y="312" width="66" height="40" rx="3" fill="#12b890" />
          <rect x="626" y="292" width="76" height="64" rx="6" fill="#b9c5ee" /><circle cx="664" cy="324" r="23" fill="#141a3f" /><g className="impeller on"><circle cx="664" cy="324" r="20" fill="none" /><path d="M664 324q-3-17 8-17 4 9-8 17q17-3 17 8-9 4-17-8q3 17-8 17-4-9 8-17q-17 3-17-8 9-4 17 8" fill="#dde5fb" /></g>
          {[[496, 146], [704, 146], [496, 354], [704, 354]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="7" fill="#ffcf7a" />)}
          <circle className="blink" cx="612" cy="160" r="6" fill="#4dffc3" /><text className="t" x="650" y="166" fontSize="13" fill="#e6eeff">REV 0.3</text>
          <path d="M480 330C420 350 380 300 326 322" fill="none" stroke="#ff5a6e" strokeWidth="6" strokeLinecap="round" /><path d="M480 344C420 380 380 330 326 346" fill="none" stroke="#0a0f2c" strokeWidth="6" strokeLinecap="round" />
          <rect x="176" y="290" width="152" height="84" rx="8" fill="#12b890" /><rect x="176" y="290" width="26" height="84" rx="8" fill="#0c8a6c" /><text className="t" x="216" y="339" fontSize="20" fill="#ffffff">3,7 V</text>
          <rect x="880" y="130" width="210" height="150" rx="10" fill="#141a3f" /><rect x="896" y="146" width="132" height="118" rx="4" fill="#050a24" /><g clipPath="url(#scope)"><path className="phase" d={`M880 205${Array.from({ length: 30 }, (_, i) => `q8 ${i % 2 ? 44 : -44} 16 0`).join("")}`} fill="none" stroke="#4dffc3" strokeWidth="3" /></g><clipPath id="scope"><rect x="896" y="146" width="132" height="118" /></clipPath><rect x="1028" y="140" width="62" height="130" fill="#141a3f" /><circle cx="1058" cy="172" r="13" fill="#dde5fb" /><circle cx="1058" cy="214" r="13" fill="#dde5fb" /><path d="M880 250C820 270 800 230 736 240" fill="none" stroke="#0a0f2c" strokeWidth="5" />
          <rect x="862" y="130" width="34" height="150" fill="#141a3f" />
        </g>

        {/* Sản phẩm */}
        <g clipPath="url(#cut3)">
          <rect width={W} height={H} fill="url(#room)" /><path d="M0 412H1200V520H0Z" fill="#0b0930" /><ellipse cx="620" cy="414" rx="210" ry="17" fill="#05041c" />
          <rect x="460" y="110" width="280" height="296" rx="66" fill="url(#shell)" /><path d="M526 112H674Q738 112 738 176" fill="none" stroke="#fff" strokeWidth="3" />
          <circle cx="600" cy="248" r="100" fill="#aab6ea" /><circle cx="600" cy="248" r="96" fill="#060a22" />
          <circle cx="600" cy="248" r="78" fill="none" stroke="#222c66" strokeWidth="9" /><circle cx="600" cy="248" r="78" fill="none" stroke="url(#ring)" strokeWidth="9" strokeLinecap="round" strokeDasharray="150 500" transform="rotate(-90 600 248)" />
          <text className="d" x="600" y="262" textAnchor="middle" fontSize="60" fill="#fff">12</text><text className="t" x="600" y="292" textAnchor="middle" fontSize="17" fill="#b9c6f2">µg/m³, trong lành</text>
          <g stroke="#93a0d8" strokeWidth="4" strokeLinecap="round">{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${564 + i * 12} 370v12`} />)}</g>
          <rect x="886" y="128" width="150" height="286" rx="24" fill="#05041c" /><rect x="893" y="135" width="136" height="272" rx="18" fill="#f2f5ff" />
          <text className="t" x="908" y="172" fontSize="15" fill="#5a6699">Phòng khách</text><text className="d" x="908" y="212" fontSize="34" fill="#0a1130">12</text><path d="M908 292l18-16 18 8 18-26 18 12 18-20 16 6" fill="none" stroke="#5b45e8" strokeWidth="4" strokeLinejoin="round" /><path d="M908 306h106" stroke="#cfd8f7" strokeWidth="2" /><rect x="908" y="330" width="106" height="34" rx="6" fill="#0a1130" /><text className="t" x="961" y="352" textAnchor="middle" fontSize="14" fill="#fff">Lịch sử</text>
          <path d="M150 412V300h170v112M176 300V214h118v86" fill="none" stroke="#2b2472" strokeWidth="10" />
        </g>
        <rect x={edge - 1.5} width="3" height={H} fill="#35dcff" />
      </svg>

      <div className="scrub">
        <label className="sr" htmlFor="chang">Kéo để đi từ phác thảo đến sản phẩm</label>
        <input id="chang" type="range" min={0} max={3} step={0.01} value={v} onPointerDown={() => (auto.current = false)} onChange={(e) => set(+e.target.value)} aria-valuetext={STAGES[at].name} />
        <ol>
          {STAGES.map((s, i) => (
            <li key={s.name}><button aria-pressed={at === i} onClick={() => set(i)}><b>{s.name}</b><span>{s.body}</span></button></li>
          ))}
        </ol>
      </div>
    </div>
  );
}
