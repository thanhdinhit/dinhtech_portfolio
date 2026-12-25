import { detailed, type Project, projectPath } from "@/lib/content";
import { BASE } from "@/lib/paths";
import Go from "./Go";
import Links, { Title } from "./Links";
import Picture from "./Picture";

type Props = { p: Project; span: number; away?: boolean } & Pick<React.HTMLAttributes<HTMLElement>, "onPointerMove" | "onPointerLeave">;

/** Bấm vào thẻ thì mở link đầu tiên; chưa có link thì mở trang chi tiết. */
export default function ProjectCard({ p, span, away, ...on }: Props) {
  const out = p.links?.[0]?.url, own = detailed(p) ? BASE + projectPath(p) : undefined;
  return (
    <article className="card" data-s={span} style={{ "--s": span } as React.CSSProperties} {...on}>
      <div className="pic"><Picture item={p} alt={p.name} />{p.sample && <span className="mau">Mẫu</span>}</div>
      <Title href={out ?? own} out={!!out}>{p.name}</Title>
      <p>{p.body}</p>
      {p.result && <p className="result"><b>Kết quả:</b> {p.result}</p>}
      {(p.made || p.year) && <p className="made">{p.made && <><b>Phạm vi thực hiện:</b> {p.made}</>}{p.made && p.year && ". "}{p.year && <><b>Năm:</b> {p.year}</>}</p>}
      <ul>{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
      {own || out ? <Links links={p.links ?? []} of={p.name} detail={own} /> : <p className="refs"><Go to="#lien-he" topic="ve" value={p.name} away={away}>Trao đổi dự án tương tự</Go></p>}
    </article>
  );
}
