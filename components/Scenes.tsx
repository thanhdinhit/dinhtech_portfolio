"use client";

import { useState } from "react";

const late = (s: number) => ({ animationDelay: `${-s}s` });

function Plant({ x, y, k = 1, d = 0 }: { x: number; y: number; k?: number; d?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <g className="sway" style={late(d)}>
        <path d="M0 0V-46" stroke="#2f7a3a" strokeWidth="4" strokeLinecap="round" />
        {[[-10, 1], [-22, 0.95], [-36, 0.75]].map(([h, s]) => (
          <g key={h} transform={`translate(0 ${h}) scale(${s})`}>
            <path d="M0 0C-8-18-26-22-38-16-34-2-16 6 0 0Z" fill="#4dab54" /><path d="M0 0C8-18 26-22 38-16 34-2 16 6 0 0Z" fill="#358a41" />
          </g>
        ))}
        <circle cx="13" cy="-14" r="6" fill="#ec4b35" /><circle cx="11" cy="-16" r="2" fill="#ff9d8a" />
      </g>
    </g>
  );
}

function Garden() {
  return (
    <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Nhà kính có cảm biến đất, ống tưới nhỏ giọt và gateway LoRa">
      <defs>
        <linearGradient id="g-sky" x2="0" y2="1"><stop stopColor="#8fcdf7" /><stop offset="1" stopColor="#e4f4ff" /></linearGradient>
        <linearGradient id="g-glass" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity=".18" /></linearGradient>
      </defs>
      <rect width="640" height="320" fill="url(#g-sky)" />
      <circle cx="78" cy="62" r="30" fill="#ffd668" />
      <path d="M0 226Q110 158 240 206T470 186T640 212V320H0Z" fill="#b7dfa0" />
      <path d="M0 262Q200 236 640 256V320H0Z" fill="#8cc673" />
      <path d="M64 276V146Q64 58 190 58H390Q516 58 516 146V276Z" fill="url(#g-glass)" stroke="#fff" strokeWidth="6" />
      <g stroke="#fff" strokeWidth="3.5" fill="none"><path d="M64 146H516M177 59V276M290 58V276M403 59V276M64 146Q120 92 177 59M516 146Q460 92 403 59" /></g>
      <path d="M78 176H502" stroke="#2b5cff" strokeWidth="6" />
      {[120, 176, 233, 290, 347, 404, 460].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 176v14`} stroke="#2b5cff" strokeWidth="4" />
          <path className="drip" style={late(i * 0.33)} d={`M${x} 192c4 6 5 8 5 11a5 5 0 0 1-10 0c0-3 1-5 5-11Z`} fill="#2f8fe6" />
          <Plant x={x} y={252} k={0.92} d={i * 0.7} />
        </g>
      ))}
      {[84, 245, 406].map((x) => <g key={x}><rect x={x} y="248" width={x === 406 ? 100 : 150} height="30" rx="4" fill="#fff" /><rect x={x} y="248" width={x === 406 ? 100 : 150} height="9" rx="4" fill="#6b4028" /></g>)}
      {[148, 319, 432].map((x, i) => <g key={x}><rect x={x - 3} y="222" width="6" height="34" fill="#dfe3ec" /><rect x={x - 10} y="204" width="20" height="22" rx="3" fill="#2b5cff" /><circle className="blink" style={late(i * 0.6)} cx={x} cy="211" r="3.5" fill="#ffd668" /></g>)}
      <path d="M574 284V150" stroke="#5a668f" strokeWidth="7" /><rect x="552" y="176" width="44" height="54" rx="5" fill="#f4f6fd" /><rect x="582" y="176" width="14" height="54" rx="5" fill="#cfd7ee" /><rect x="560" y="186" width="16" height="9" fill="#2b5cff" />
      <g fill="none" stroke="#2b5cff" strokeWidth="5" strokeLinecap="round">{[16, 30, 44].map((r, i) => <path key={r} className="radio" style={late(1.8 - i * 0.25)} d={`M${574 - r * 0.72} ${142 - r * 0.7}A${r} ${r} 0 0 1 ${574 + r * 0.72} ${142 - r * 0.7}`} />)}</g>
      <circle cx="574" cy="146" r="6" fill="#2b5cff" />
    </svg>
  );
}

function Line() {
  return (
    <svg viewBox="0 0 640 320" preserveAspectRatio="xMaxYMid slice" role="img" aria-label="Dây chuyền đóng gói với tay máy, cổng cảm biến và màn hình hiệu suất">
      <rect width="640" height="320" fill="#dbe3f7" />
      <path d="M0 0H640V26H0Z" fill="#b9c6ec" /><path d="M0 252H640V320H0Z" fill="#9fb0e0" />
      <g fill="#c8d3f2">{[24, 116, 208].map((x) => <rect key={x} x={x} y="48" width="76" height="92" rx="3" />)}</g>
      <rect x="352" y="44" width="260" height="126" rx="8" fill="#0a1130" /><rect x="360" y="52" width="244" height="110" rx="3" fill="#2b5cff" />
      <text x="374" y="76" fill="#fff" className="t" fontSize="15">Sản lượng theo giờ</text>
      {[38, 52, 44, 60, 57, 68, 40, 63].map((h, i) => <rect key={i} className="bar" style={late(i * 0.4)} x={376 + i * 27} y={154 - h} width="17" height={h} fill={i === 6 ? "#ff7f45" : "#fff"} />)}
      <rect x="0" y="216" width="640" height="16" fill="#15182a" /><rect x="0" y="232" width="640" height="18" fill="#5668a8" />
      <g className="belt">{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${i * 40 - 40} 216l12 16`} stroke="#4b5270" strokeWidth="4" />)}</g>
      {[40, 180, 320, 460, 600].map((x) => <g key={x}><rect x={x - 6} y="250" width="12" height="52" fill="#46558f" /><circle cx={x} cy="241" r="7" fill="#dfe3ec" /></g>)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className="crate" style={late(i * 2)}>
          <rect x="0" y="162" width="62" height="54" fill="#e0a565" /><rect x="42" y="162" width="20" height="54" fill="#c4874a" /><path d="M0 182H62" stroke="#f7e3c4" strokeWidth="8" /><rect x="8" y="194" width="18" height="13" fill="#fff" />
        </g>
      ))}
      <g><rect x="248" y="130" width="14" height="92" fill="#ffc45e" /><rect x="308" y="130" width="14" height="92" fill="#d6a23a" /><rect x="242" y="118" width="86" height="18" rx="4" fill="#ffc45e" /><path className="blink" d="M262 178H308" stroke="#ff3b2f" strokeWidth="4" /></g>
      <g>
        <rect x="112" y="228" width="68" height="34" rx="4" fill="#0a1130" />
        <g className="arm">
          <path d="M146 232L122 128" stroke="#ff7f45" strokeWidth="25" strokeLinecap="round" /><circle cx="146" cy="232" r="17" fill="#2b5cff" />
          <g className="fore"><path d="M122 128L196 104" stroke="#ff9440" strokeWidth="19" strokeLinecap="round" /><path d="M196 104v26m-13 14v-12h26v12" fill="none" stroke="#15182a" strokeWidth="8" /></g>
          <circle cx="122" cy="128" r="14" fill="#2b5cff" />
        </g>
      </g>
      <g><rect x="30" y="170" width="12" height="60" fill="#8a96bd" /><rect x="24" y="152" width="24" height="18" fill="#57c27a" className="blink" /><rect x="24" y="134" width="24" height="18" fill="#ffc45e" opacity=".5" /><rect x="24" y="116" width="24" height="18" rx="4" fill="#ec4b35" opacity=".45" /></g>
    </svg>
  );
}

const ROOMS = [
  { id: "ngu", name: "Phòng ngủ", x: 92, y: 118, w: 112, h: 74 },
  { id: "lam", name: "Phòng làm việc", x: 212, y: 118, w: 116, h: 74 },
  { id: "khach", name: "Phòng khách", x: 92, y: 200, w: 142, h: 76 },
  { id: "bep", name: "Bếp", x: 242, y: 200, w: 86, h: 76 },
];

function Home() {
  const [on, setOn] = useState<Record<string, boolean>>({ khach: true, lam: true });
  const flip = (id: string) => setOn((o) => ({ ...o, [id]: !o[id] }));
  return (
    <svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Ngôi nhà cắt ngang, bấm từng phòng để bật tắt đèn">
      <rect width="420" height="300" fill="#0b1550" />
      {[[40, 40], [92, 74], [320, 34], [372, 92], [20, 128], [250, 22], [396, 150]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="#fff" />)}
      <circle cx="356" cy="58" r="22" fill="#ffe9b0" /><circle cx="347" cy="52" r="19" fill="#0b1550" />
      <path d="M0 262Q210 244 420 262V300H0Z" fill="#06104a" />
      <path d="M64 116L210 36 356 116Z" fill="#ff7f45" /><path d="M210 36L356 116H210Z" fill="#e0612a" />
      <rect x="82" y="110" width="256" height="176" fill="#f4f6fd" />
      {ROOMS.map((r) => (
        <g key={r.id} className="room" role="switch" tabIndex={0} aria-checked={!!on[r.id]} aria-label={`Đèn ${r.name.toLowerCase()}`}
          onClick={() => flip(r.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(r.id); } }}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={on[r.id] ? "#ffdc8c" : "#2a3b8c"} />
          {on[r.id] && <path d={`M${r.x + r.w / 2 - 9} ${r.y + 18}L${r.x + r.w / 2 - 38} ${r.y + r.h}h76L${r.x + r.w / 2 + 9} ${r.y + 18}Z`} fill="#fff2cc" />}
          <path d={`M${r.x + r.w / 2} ${r.y}v9`} stroke="#0a1130" strokeWidth="2" /><path d={`M${r.x + r.w / 2 - 11} ${r.y + 18}q0-10 11-10t11 10Z`} fill={on[r.id] ? "#ff7f45" : "#7d8dcf"} />
        </g>
      ))}
      <g fill="#2b5cff" pointerEvents="none">
        <path d="M98 192v-22h8v8h52q14 0 14 14Z" /><path d="M262 192v-30h54v30h-6v-24h-42v24Z" /><rect x="276" y="142" width="26" height="17" rx="2" />
        <path d="M104 276v-22q0-6 6-6h4v14h52v-14h4q6 0 6 6v22Z" /><path d="M252 276v-30h66v30Z" /><rect x="296" y="222" width="20" height="24" />
      </g>
    </svg>
  );
}

function Aoi() {
  const pins = Array.from({ length: 9 }, (_, i) => 96 + i * 28);
  return (
    <svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ảnh mối hàn được mô hình khoanh vùng: đạt và thiếu thiếc">
      <rect width="420" height="300" fill="#2b5cff" />
      <g stroke="#6d95ff" strokeWidth="9" fill="none">{pins.map((x, i) => <path key={x} d={`M${x} 60V${20 - i}M${x} 236v80`} />)}</g>
      {pins.map((x) => <g key={x}><rect x={x - 9} y="52" width="18" height="44" fill="#ffc45e" /><rect x={x - 9} y="204" width="18" height="44" fill="#ffc45e" /><path d={`M${x - 7} 100V72q7-12 14 0v28Z`} fill="#dfe3ec" /><path d={`M${x} 100V66q7 0 7 10v24Z`} fill="#aeb6c8" />{x !== 180 && <><path d={`M${x - 7} 200v28q7 12 14 0v-28Z`} fill="#dfe3ec" /><path d={`M${x} 200v34q7 0 7-10v-24Z`} fill="#aeb6c8" /></>}</g>)}
      <path d="M176 200h8v18h-8Z" fill="#aeb6c8" />
      <rect x="70" y="92" width="280" height="116" rx="5" fill="#14161f" /><path d="M75 92H345L340 99H80Z" fill="#343949" /><circle cx="92" cy="190" r="6" fill="#343949" />
      <text x="210" y="158" textAnchor="middle" className="t" fontSize="25" fill="#c9cfe4">STM32</text>
      <g fill="none" strokeWidth="4"><rect x="80" y="44" width="88" height="58" stroke="#fff" /><rect className="pulse" x="164" y="196" width="32" height="58" stroke="#ff9440" /></g>
      <rect x="78" y="20" width="58" height="24" fill="#fff" /><text x="107" y="37" textAnchor="middle" className="t" fontSize="15" fill="#0a1130">Đạt</text>
      <rect x="162" y="252" width="104" height="26" fill="#ff9440" /><text x="214" y="270" textAnchor="middle" className="t" fontSize="15" fill="#0a1130">Thiếu thiếc</text>
      <g className="scan"><rect x="-46" width="46" height="300" fill="#fff" opacity=".13" /><rect width="3" height="300" fill="#fff" /></g>
    </svg>
  );
}

function Docs() {
  return (
    <svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Cửa sổ hỏi đáp, câu trả lời trỏ tới đoạn được trích trong tài liệu">
      <rect width="420" height="300" fill="#7a5cff" /><circle cx="60" cy="280" r="120" fill="#6547ec" />
      <g transform="rotate(4 320 160)"><rect x="252" y="38" width="150" height="214" fill="#fff" /><path d="M402 38v214H252l6 6h150V44Z" fill="#4a30c4" />
        <g fill="#cfd7ee">{[86, 100, 114, 172, 186, 200, 214].map((y, i) => <rect key={y} x="268" y={y} width={i % 3 === 2 ? 78 : 118} height="6" />)}</g>
        <rect x="268" y="56" width="74" height="12" fill="#0a1130" /><rect className="pulse" x="262" y="128" width="130" height="34" fill="#ffe39a" /><g fill="#0a1130"><rect x="268" y="135" width="116" height="6" /><rect x="268" y="149" width="92" height="6" /></g></g>
      <rect x="22" y="44" width="246" height="220" rx="12" fill="#0a1130" /><rect x="28" y="50" width="234" height="208" rx="7" fill="#f4f6fd" />
      <path d="M88 64h150q10 0 10 10v26q0 10-10 10H88q-10 0-10-10V74q0-10 10-10Z" fill="#2b5cff" /><text x="92" y="84" className="t" fontSize="13.5" fill="#fff"><tspan>Bao lâu phải hiệu chuẩn</tspan><tspan x="92" dy="17">đồng hồ áp suất?</tspan></text>
      <rect x="42" y="124" width="186" height="86" rx="10" fill="#fff" stroke="#d3daee" />
      <text x="54" y="146" className="t" fontSize="13.5" fill="#0a1130"><tspan>12 tháng một lần, hoặc</tspan><tspan x="54" dy="18">ngay sau khi sửa chữa.</tspan></text>
      <rect className="pulse" x="54" y="178" width="122" height="22" rx="11" fill="#ffe39a" /><text x="66" y="193" className="t" fontSize="12.5" fill="#0a1130">QT-07, trang 4</text>
      <rect x="42" y="222" width="206" height="26" rx="13" fill="#fff" stroke="#b9c3e0" /><rect className="caret" x="56" y="228" width="2.5" height="14" fill="#2b5cff" />
      <path d="M176 189Q226 206 270 150" fill="none" stroke="#ff7f45" strokeWidth="3.5" strokeDasharray="7 6" className="dash" />
    </svg>
  );
}

function Flash() {
  const ports = ["COM3", "COM4", "ttyUSB0", "cu.usb-01"];
  return (
    <svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Cửa sổ tool nạp firmware cho bốn bo mạch cùng lúc">
      <rect width="420" height="300" fill="#ff7f45" /><path d="M0 232H420V300H0Z" fill="#e0612a" />
      <rect x="46" y="28" width="328" height="196" rx="10" fill="#0a1130" /><path d="M46 58H374V214q0 10-10 10H56q-10 0-10-10Z" fill="#fff" />
      <g><circle cx="64" cy="43" r="5" fill="#ff7a66" /><circle cx="80" cy="43" r="5" fill="#ffc45e" /><circle cx="96" cy="43" r="5" fill="#6fcf8c" /></g>
      <text x="210" y="48" textAnchor="middle" className="t" fontSize="14" fill="#fff">Nạp firmware</text>
      {ports.map((p, i) => (
        <g key={p} transform={`translate(62 ${74 + i * 36})`}>
          <text y="15" className="m" fontSize="13" fill="#0a1130">{p}</text>
          <rect x="88" y="4" width="180" height="14" fill="#e1e6f5" /><rect className="load" style={late(i * 0.9)} x="88" y="4" width="180" height="14" fill="#2b5cff" />
          <circle className="blink" style={late(i * 0.5)} cx="286" cy="11" r="6" fill="#57c27a" />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${58 + i * 82} 244)`}><path d="M29-20V2" stroke="#0a1130" strokeWidth="6" /><rect width="58" height="36" rx="3" fill="#2b5cff" /><rect x="6" y="7" width="20" height="22" fill="#dfe3ec" /><rect x="33" y="11" width="14" height="14" fill="#14161f" /><rect x="21" y="-5" width="16" height="9" fill="#dfe3ec" /><path d="M0 36h58v4H0Z" fill="#1a3cc4" /></g>
      ))}
    </svg>
  );
}

function Meter() {
  const wave = (o: number) => Array.from({ length: 145 }, (_, i) => `${i ? "L" : "M"}${i * 6 - 10} ${(150 + Math.sin((i * 6 * Math.PI * 2) / 210 + o) * 92).toFixed(1)}`).join("");
  return (
    <svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Đồng hồ điện gắn ray với ba pha đỏ, vàng, xanh chạy phía sau">
      <rect width="420" height="300" fill="#0a1130" />
      <g stroke="#1d2a66" strokeWidth="1.5">{[30, 90, 150, 210, 270].map((y) => <path key={y} d={`M0 ${y}H420`} />)}{[30, 90, 150, 210, 270, 330, 390].map((x) => <path key={x} d={`M${x} 0V300`} />)}</g>
      <g className="phase" fill="none" strokeWidth="5"><path d={wave(0)} stroke="#ff5a4a" /><path d={wave(2.094)} stroke="#ffc45e" /><path d={wave(4.188)} stroke="#5b83ff" /></g>
      <rect y="134" width="420" height="32" fill="#b9c1d6" /><rect y="134" width="420" height="8" fill="#e6eaf4" />
      <rect x="122" y="50" width="176" height="200" rx="8" fill="#f4f6fd" /><rect x="278" y="50" width="20" height="200" rx="8" fill="#ccd4ea" />
      <rect x="138" y="92" width="136" height="88" rx="4" fill="#0a1130" /><rect x="143" y="97" width="126" height="78" fill="#cfe3b8" />
      {["L1  231 V  4,2 A", "L2  229 V  3,8 A", "L3  230 V  4,0 A"].map((t, i) => <text key={t} x="151" y={117 + i * 22} className="m" fontSize="12" fill="#1c2b12">{t}</text>)}
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={136 + i * 36} y="58" width="28" height="24" rx="2" fill="#2b5cff" /><circle cx={150 + i * 36} cy="70" r="7" fill="#dfe3ec" /><path d={`M${145 + i * 36} 70h10`} stroke="#5a668f" strokeWidth="2" /><rect x={136 + i * 36} y="216" width="28" height="24" rx="2" fill="#2b5cff" /><circle cx={150 + i * 36} cy="228" r="7" fill="#dfe3ec" /><path d={`M${145 + i * 36} 228h10`} stroke="#5a668f" strokeWidth="2" /></g>)}
      <circle className="blink" cx="146" cy="198" r="5" fill="#ff5a4a" /><text x="158" y="203" className="t" fontSize="13" fill="#5a668f">RS-485</text>
    </svg>
  );
}

function Robot() {
  return (
    <svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Xe robot có mắt siêu âm bên cạnh các khối lệnh">
      <rect width="420" height="300" fill="#19c9ad" /><path d="M0 226H420V300H0Z" fill="#12a891" /><path d="M0 268H420" stroke="#0a1130" strokeWidth="15" />
      <g className="t" fontSize="14" fill="#fff">
        <path d="M24 60q0-8 8-8h12l6 6h16l6-6h92q8 0 8 8v26q0 8-8 8H72l-6 6H50l-6-6H32q-8 0-8-8Z" fill="#2b5cff" /><text x="38" y="78">Nếu vật cản gần</text>
        <path d="M24 102q0-8 8-8h12l6 6h16l6-6h64q8 0 8 8v26q0 8-8 8H72l-6 6H50l-6-6H32q-8 0-8-8Z" fill="#ff7f45" /><text x="38" y="121">Rẽ trái 90°</text>
        <path d="M24 144q0-8 8-8h12l6 6h16l6-6h48q8 0 8 8v26q0 8-8 8H32q-8 0-8-8Z" fill="#c23f7a" /><text x="38" y="163">Kêu bíp</text>
      </g>
      <g className="bob">
        <path d="M306 74V44" stroke="#5a668f" strokeWidth="5" /><circle className="blink" cx="306" cy="40" r="8" fill="#ff5a4a" />
        <rect x="236" y="74" width="140" height="84" rx="12" fill="#2b5cff" /><path d="M356 74h8q12 0 12 12v60q0 12-12 12h-8Z" fill="#1a3cc4" />
        {[272, 338].map((x) => <g key={x}><circle cx={x} cy="114" r="27" fill="#dfe3ec" /><circle cx={x} cy="114" r="19" fill="#14161f" /><circle cx={x - 6} cy="107" r="5" fill="#fff" /></g>)}
        <rect x="290" y="146" width="30" height="5" fill="#fff" />
        <rect x="248" y="158" width="116" height="24" fill="#f4f6fd" /><rect x="222" y="180" width="168" height="38" rx="9" fill="#ff7f45" /><path d="M222 206h168v3q0 9-9 9H231q-9 0-9-9Z" fill="#e0612a" />
        <g fill="#fff"><circle cx="246" cy="198" r="5" /><circle cx="366" cy="198" r="5" /></g>
      </g>
      {[236, 376].map((x) => <g key={x}><rect x={x - 20} y="186" width="40" height="76" rx="13" fill="#15182a" /><g stroke="#3a405c" strokeWidth="5" className="tread">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${x - 14} ${198 + i * 13}h28`} />)}</g></g>)}
    </svg>
  );
}

function Invoice() {
  return (
    <svg viewBox="28 0 604 320" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Hoá đơn được quét từng dòng và ghi sang bảng Excel">
      <defs><linearGradient id="v-bg" x2="1" y2="1"><stop stopColor="#0b6b5c" /><stop offset="1" stopColor="#0a3a7a" /></linearGradient></defs>
      <rect width="640" height="320" fill="url(#v-bg)" />
      <g transform="rotate(-3 180 160)">
        <path d="M70 26H290V286l-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10-10 10Z" fill="#f7f9ff" />
        <text x="92" y="60" className="t" fontSize="20" fill="#0a1130">HOÁ ĐƠN</text>
        <g fill="#c4cdea">{[88, 118, 148, 178].map((y) => <g key={y}><rect x="92" y={y} width="92" height="9" rx="2" /><rect x="232" y={y} width="40" height="9" rx="2" /></g>)}</g>
        <rect x="92" y="214" width="180" height="3" fill="#0a1130" /><text x="92" y="246" className="t" fontSize="17" fill="#0a1130">Tổng</text><text x="272" y="246" textAnchor="end" className="t" fontSize="17" fill="#0a1130">2.590.000</text>
        <g className="sheet-scan"><rect x="56" y="70" width="248" height="26" fill="#3fe8c0" opacity=".28" /><rect x="56" y="94" width="248" height="4" fill="#3fe8c0" /></g>
      </g>
      <path d="M306 160H352" stroke="#3fe8c0" strokeWidth="5" strokeDasharray="7 6" className="dash" />
      <rect x="362" y="44" width="250" height="232" rx="8" fill="#fff" /><path d="M362 80V52q0-8 8-8H604q8 0 8 8V80Z" fill="#107c41" /><text x="378" y="69" className="t" fontSize="17" fill="#fff">So-chi.xlsx</text>
      <g stroke="#d4dbea" strokeWidth="2"><path d="M362 116H612M362 152H612M362 188H612M362 224H612M478 80V276M540 80V276" /></g>
      {[0, 1, 2, 3].map((i) => <g key={i} className="cell" style={late(i * -0.55)}><rect x="374" y={93 + i * 36} width={[86, 70, 90, 60][i]} height="10" rx="2" fill="#23305c" /><rect x="500" y={93 + i * 36} width="22" height="10" rx="2" fill="#5a6699" /><rect x="552" y={93 + i * 36} width="48" height="10" rx="2" fill="#107c41" /></g>)}
      <text x="374" y="256" className="t" fontSize="16" fill="#107c41">=SUM</text><text x="602" y="256" textAnchor="end" className="t" fontSize="15" fill="#107c41">2.590.000</text>
    </svg>
  );
}

function Meeting() {
  const bars = [14, 34, 58, 92, 64, 110, 78, 44, 96, 124, 70, 40, 88, 56, 30, 66, 100, 48, 22];
  return (
    <svg viewBox="20 0 604 320" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sóng âm của cuộc họp chuyển thành biên bản Word và slide">
      <defs><linearGradient id="m-bg" x2="1" y2="1"><stop stopColor="#7a2a8c" /><stop offset="1" stopColor="#2b1c8f" /></linearGradient></defs>
      <rect width="640" height="320" fill="url(#m-bg)" />
      {bars.map((h, i) => <rect key={i} className="bar" style={late(i * 0.37)} x={40 + i * 12.6} y={160 - h / 2} width="8" height={h} rx="4" fill={i % 7 < 4 ? "#ffb64d" : "#ff7fb8"} />)}
      <path d="M290 160H328" stroke="#fff" strokeWidth="5" strokeDasharray="7 6" className="dash" />
      <g transform="translate(-16 0) rotate(3 520 180)"><rect x="430" y="138" width="186" height="118" rx="7" fill="#ff8a5c" /><text x="520" y="168" className="t" fontSize="16" fill="#3a0f1c">Tóm tắt</text><g fill="#3a0f1c">{[[0, 34], [1, 54], [2, 42], [3, 62]].map(([k, h]) => <rect key={k} className="bar" style={late(k)} x={520 + k * 23} y={242 - h} width="16" height={h} />)}</g></g>
      <g transform="translate(-44 0)"><rect x="386" y="36" width="168" height="196" rx="6" fill="#fff" /><path d="M386 64V42q0-6 6-6H548q6 0 6 6V64Z" fill="#2b5cd9" /><text x="400" y="56" className="t" fontSize="15" fill="#fff">Biên bản họp</text>
      {[["Quyết định", 90], ["Việc cần làm", 138], ["Thời hạn", 186]].map(([t, y], i) => <g key={t} className="cell" style={late(i * -0.7)}><text x="400" y={y} className="t" fontSize="14" fill="#0a1130">{t}</text><rect x="400" y={+y + 9} width="136" height="7" rx="2" fill="#c4cdea" /><rect x="400" y={+y + 22} width={90 + i * 14} height="7" rx="2" fill="#c4cdea" /></g>)}</g>
    </svg>
  );
}

/** Tên hình dùng trong data/*.json, trường "scene" */
export const SCENES: Record<string, () => React.ReactElement> = { garden: Garden, line: Line, home: Home, aoi: Aoi, docs: Docs, flash: Flash, meter: Meter, robot: Robot, invoice: Invoice, meeting: Meeting };
