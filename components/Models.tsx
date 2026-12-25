import { MODELS } from "@/lib/content";
import Go from "./Go";
import { ICONS } from "./icons";

const HUES = ["#35dcff", "#ffc766", "#8fa0ff", "#c79bff", "#9be86a", "#ff8fc7"];

/** Mỗi hình thức trả lời cùng bốn câu hỏi, các hàng thẳng nhau giữa các thẻ để dễ so sánh. */
export default function Models() {
  return (
    <div className="deals">
      {MODELS.map((m, i) => (
        <article key={m.name} className="card tile" style={{ "--c": HUES[i % HUES.length] } as React.CSSProperties}>
          <header><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[m.icon] ?? ICONS.tool} /></svg><h3>{m.name}</h3><p>{m.body}</p></header>
          <dl>
            <div><dt>Phù hợp khi</dt><dd>{m.when}</dd></div>
            <div><dt>Bạn nhận được</dt><dd><ul>{m.get.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>
            <div><dt>Chi phí</dt><dd>{m.fee}</dd></div>
            <div><dt>Bắt đầu bằng</dt><dd>{m.start}</dd></div>
          </dl>
          <Go to="#lien-he" topic="ve" value={`hình thức ${m.name.toLowerCase()}`}>Chọn hình thức này</Go>
        </article>
      ))}
    </div>
  );
}
