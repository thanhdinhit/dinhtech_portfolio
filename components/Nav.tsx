"use client";

import { useEffect, useState } from "react";
import { MENU } from "@/lib/content";
import { at, BASE } from "@/lib/paths";

export const Mark = ({ size }: { size: number }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true"><path d="M18 10v44h16l18-18v-8L34 10Z" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinejoin="round" /><circle cx="18" cy="54" r="9" fill="#35dcff" /><circle cx="18" cy="54" r="3.2" fill="#07102b" /></svg>
);

export function Logo({ away }: { away?: boolean }) {
  return <a className="logo" href={away ? `${BASE}/` : "#top"}><Mark size={28} />DinhTech</a>;
}

/** `here`: mục đang xem. Ở trang chủ thì tự đổi theo phần nằm giữa màn hình. */
export default function Nav({ away, here }: { away?: boolean; here?: string }) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(here);
  useEffect(() => {
    if (away) return;
    const seen = new Set<string>();
    const eye = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) seen.add(e.target.id); else seen.delete(e.target.id);
      // Phần nằm trong phần khác (quy trình trong ý tưởng) đứng sau trong menu nên được ưu tiên
      setNow(MENU.findLast(([id]) => seen.has(id))?.[0]);
    }, { rootMargin: "-45% 0px -54% 0px" });
    for (const [id] of MENU) { const n = document.getElementById(id); if (n) eye.observe(n); }
    return () => eye.disconnect();
  }, [away]);
  return (
    <header className="top" data-open={open ? "1" : "0"} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <Logo away={away} />
      <nav id="menu-chinh" aria-label="Chính" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
        {MENU.map(([id, t]) => <a key={id} href={at(id, away)} aria-current={id === now ? (away ? "page" : "location") : undefined}>{t}</a>)}
      </nav>
      <a className="cta" href={at("lien-he", away)} onClick={() => setOpen(false)}>Liên hệ</a>
      <button className="menu" aria-expanded={open} aria-controls="menu-chinh" onClick={() => setOpen(!open)}>{open ? "Đóng" : "Menu"}</button>
    </header>
  );
}
