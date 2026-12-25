"use client";

import { useEffect, useRef, useState } from "react";

const COUNT = 48;
const STEPS = [
  { name: "Phát hiện", line: (n: number) => `Thiết bị ${n} ngừng gửi dữ liệu, cảnh báo được tạo tự động.` },
  { name: "Chẩn đoán từ xa", line: () => "Đọc nhật ký: tràn bộ nhớ đệm sau nhiều lần mất mạng." },
  { name: "Cập nhật OTA", line: () => "Gửi bản vá đã ký số, thiết bị tự khởi động lại." },
  { name: "Khôi phục", line: (n: number) => `Thiết bị ${n} hoạt động trở lại, dữ liệu lưu tạm đã đồng bộ.` },
];

export default function SupportDemo() {
  const [bad, setBad] = useState(17);
  const [step, setStep] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const run = () => {
    clearTimeout(timer.current);
    setBad(Math.floor(Math.random() * COUNT));
    const go = (i: number) => { setStep(i); if (i < STEPS.length - 1) timer.current = setTimeout(() => go(i + 1), 1700); };
    go(0);
  };
  const busy = step >= 0 && step < STEPS.length - 1;

  return (
    <div className="ops">
      <div className="fleet" role="img" aria-label={busy ? `48 thiết bị, thiết bị ${bad + 1} đang được xử lý` : "48 thiết bị đang hoạt động"}>
        {Array.from({ length: COUNT }, (_, i) => (
          <i key={i} data-s={i !== bad || !busy ? "ok" : step === 2 ? "fix" : "bad"} style={{ animationDelay: `${((i * 37) % 48) * -0.09}s` }} />
        ))}
      </div>
      <div className="case">
        <p className="state"><b>{busy ? COUNT - 1 : COUNT}/{COUNT}</b> thiết bị trực tuyến</p>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.name} data-s={step > i || (step === i && !busy) ? "done" : step === i ? "now" : "wait"}>
              <b>{s.name}</b><span>{s.line(bad + 1)}</span>
            </li>
          ))}
        </ol>
        <button className="btn glow" onClick={run} disabled={busy}>{busy ? "Đang xử lý" : step < 0 ? "Mô phỏng một sự cố" : "Mô phỏng lại"}</button>
        <span className="sr" role="status">{step >= 0 ? STEPS[step].line(bad + 1) : ""}</span>
      </div>
    </div>
  );
}
