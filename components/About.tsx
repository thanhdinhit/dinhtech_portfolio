import { ABOUT, FAQ, SECTIONS, TESTIMONIALS } from "@/lib/content";
import { asset } from "@/lib/paths";
import { spans } from "@/lib/spans";
import { Mark } from "./Nav";

/** Người thực hiện ở bên trái, câu hỏi thường gặp ở bên phải, đánh giá của khách ở dưới. */
export default function About() {
  const span = spans(TESTIMONIALS.length, 3);
  return (
    <>
      <div className="about">
        <article className="card who">
          <header>
            {ABOUT.image ? <img src={asset(ABOUT.image)} alt={ABOUT.name} loading="lazy" decoding="async" /> : <span className="face"><Mark size={52} /></span>}
            <div><h3>{ABOUT.name}</h3><p>{ABOUT.role}</p></div>
          </header>
          <p>{ABOUT.body}</p>
          <dl>{ABOUT.points.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {!!ABOUT.credentials.length && <ul>{ABOUT.credentials.map((c) => <li key={c.name}>{c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer">{c.name}</a> : c.name}{c.note && <span>{c.note}</span>}</li>)}</ul>}
          {ABOUT.cv && <p className="refs"><a href={ABOUT.cv} target="_blank" rel="noopener noreferrer">Hồ sơ năng lực</a></p>}
          <a className="btn line" href="#lien-he">Trao đổi trực tiếp</a>
        </article>
        <div className="faq">
          {FAQ.map((f, i) => <details key={f.q} name="hoi-dap" open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </div>
      {!!TESTIMONIALS.length && (
        <>
          <h3 className="sub">{SECTIONS["danh-gia"].title}</h3>
          <div className="works quotes">
            {TESTIMONIALS.map((t, i) => (
              <article key={t.name + i} className="card" data-s={span[i]} style={{ "--s": span[i] } as React.CSSProperties}>
                <blockquote>{t.quote}</blockquote>
                <p className="kind">{t.image && <img src={asset(t.image)} alt="" loading="lazy" />}<b>{t.name}</b>{t.role && <> {t.role}</>}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}
