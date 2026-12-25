"use client";

import { useEffect, useRef, useState } from "react";
import { DOMAINS, FIELDS } from "@/lib/content";
import { listen } from "@/lib/link";
import Go from "./Go";
import { ICONS } from "./icons";
import Logo from "./Logo";

/** Mỗi lĩnh vực: ba nhóm việc cụ thể, thứ cần chuẩn bị, kết quả nhận về và công cụ. */
export default function Services() {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (i: number) => { const n = (i + DOMAINS.length) % DOMAINS.length; setAt(n); tabs.current[n]?.focus(); };
  useEffect(() => listen("dich-vu", (id) => {
    const i = DOMAINS.findIndex((d) => d.id === id);
    if (i < 0) return;
    setAt(i);
    const t = tabs.current[i], rail = t?.parentElement;
    if (t && rail && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: t.offsetLeft - 20 });
  }), []);

  return (
    <div className="services" style={{ "--c": DOMAINS[at].hue } as React.CSSProperties}>
      <div className="rail" role="tablist" aria-label="Lĩnh vực dịch vụ" aria-orientation="vertical">
        {DOMAINS.map((k, i) => (
          <button
            key={k.id} role="tab" id={`dv-${k.id}`} aria-selected={i === at} aria-controls={`dv-nd-${k.id}`} tabIndex={i === at ? 0 : -1}
            style={{ "--c": k.hue } as React.CSSProperties} ref={(n) => { tabs.current[i] = n; }} onClick={() => setAt(i)}
            onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[k.id]} /></svg>{k.label}
          </button>
        ))}
      </div>
      <div className="deck">
        {DOMAINS.map((d, i) => (
          <div key={d.id} className="sheet" role="tabpanel" id={`dv-nd-${d.id}`} aria-labelledby={`dv-${d.id}`} data-on={i === at ? "1" : "0"} style={{ "--c": d.hue } as React.CSSProperties}>
            <h3>{d.title}</h3>
            <p>{d.body}</p>
            <div className="kits">
              {d.groups.map((g, k) => (
                <section key={g.name} className="card" style={{ animationDelay: `${k * 70}ms` }}>
                  <h4><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[g.icon]} /></svg>{g.name}</h4>
                  <ul>{g.items.map((t) => <li key={t}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{t}</li>)}</ul>
                </section>
              ))}
            </div>
            <dl>
              <div><dt>Cần từ bạn</dt><dd>{d.send}</dd></div>
              <div><dt>Bạn nhận được</dt><dd>{d.out}</dd></div>
              <div><dt>Công cụ chính</dt><dd className="tools">{d.tools.map((t) => <span key={t}><Logo name={t} />{t}</span>)}</dd></div>
            </dl>
            <p className="links">
              <Go to="#lien-he" topic="can" value={d.id} className="btn glow">Tư vấn lĩnh vực này</Go>
              {FIELDS.includes(d.field) && <Go to="#du-an" topic="du-an" value={d.field} className="btn line">Xem dự án liên quan</Go>}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
