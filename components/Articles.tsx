import Link from "next/link";
import { type Article, articlePath, day } from "@/lib/content";
import { spans } from "@/lib/spans";
import { Title } from "./Links";
import { BASE } from "@/lib/paths";
import Picture from "./Picture";

/** Bài có link thì mở trang ngoài, không có thì mở bài trong data/articles/. */
export default function Articles({ list, more }: { list: Article[]; more?: boolean }) {
  const span = spans(list.length, 3);
  return (
    <>
      <div className="works posts">
        {list.map((a, i) => {
          const out = a.links?.[0]?.url;
          return (
            <article key={a.id} className="card" data-s={span[i]} style={{ "--s": span[i] } as React.CSSProperties}>
              <div className="pic"><Picture item={a} alt="" />{a.sample && <span className="mau">Mẫu</span>}</div>
              <p className="kind">{a.tag && <span>{a.tag}</span>}<time dateTime={a.date}>{day(a.date)}</time></p>
              <Title href={out ?? BASE + articlePath(a)} out={!!out}>{a.title}</Title>
              <p>{a.summary}</p>
            </article>
          );
        })}
      </div>
      {more && <p className="after"><Link className="go" href="/bai-viet/">Tất cả bài viết</Link></p>}
    </>
  );
}
