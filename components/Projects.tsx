"use client";

import { useEffect, useRef, useState } from "react";
import { FIELDS, hasSample, PROJECTS } from "@/lib/content";
import { listen } from "@/lib/link";
import { spans } from "@/lib/spans";
import ProjectCard from "./ProjectCard";

/** Số dự án hiện sẵn, phần còn lại mở bằng nút "Xem thêm". */
const FIRST = 10;

export default function Projects({ away }: { away?: boolean }) {
  const [field, setField] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const match = PROJECTS.filter((p) => !field || p.fields.includes(field));
  const list = all || match.length <= FIRST + 1 ? match : match.slice(0, FIRST);
  const span = spans(list.length, 3);

  useEffect(() => listen("du-an", (f) => { setField(FIELDS.includes(f) ? f : null); }), []);

  // Hình chỉ chuyển động khi đang ở trong khung nhìn
  useEffect(() => {
    const eye = new IntersectionObserver((es) => es.forEach((e) => ((e.target as HTMLElement).dataset.live = e.isIntersecting ? "1" : "0")), { rootMargin: "80px" });
    grid.current!.querySelectorAll("article").forEach((n) => eye.observe(n));
    return () => eye.disconnect();
  }, [field, all]);

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
    e.currentTarget.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 7}deg`);
  };
  const rest = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); };

  return (
    <>
      <div className="filter" role="group" aria-label="Lọc dự án theo lĩnh vực">
        <button aria-pressed={!field} onClick={() => setField(null)}>Tất cả</button>
        {FIELDS.map((f) => <button key={f} aria-pressed={field === f} onClick={() => setField(f)}>{f}</button>)}
      </div>
      <div className="works" ref={grid}>
        {list.map((p, i) => (
          <ProjectCard key={p.id} p={p} span={span[i]} away={away} onPointerMove={tilt} onPointerLeave={rest} />
        ))}
      </div>
      {(list.length < match.length || hasSample) && (
        <div className="after">
          {hasSample && <p>Thẻ có nhãn Mẫu minh hoạ phạm vi triển khai, chưa phải sản phẩm đã bàn giao.</p>}
          {list.length < match.length && <button className="btn line" onClick={() => setAll(true)}>Xem thêm {match.length - list.length} dự án</button>}
        </div>
      )}
    </>
  );
}
