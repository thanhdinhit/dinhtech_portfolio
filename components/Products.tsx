import { PRODUCTS } from "@/lib/content";
import { spans } from "@/lib/spans";
import Go from "./Go";
import Links, { Title } from "./Links";
import Picture from "./Picture";

export default function Products() {
  const span = spans(PRODUCTS.length, 4);
  return (
    <div className="works goods">
      {PRODUCTS.map((p, i) => (
        <article key={p.id} className="card" data-s={span[i]} style={{ "--s": span[i] } as React.CSSProperties}>
          <div className="pic"><Picture item={p} alt={p.name} />{p.sample && <span className="mau">Mẫu</span>}</div>
          {p.kind && <p className="kind">{p.kind}</p>}
          <Title href={p.links?.[0]?.url} out>{p.name}</Title>
          <p>{p.body}</p>
          {p.price && <p className="price">{p.price}</p>}
          {!!p.links?.length && <Links links={p.links} of={p.name} />}
          <Go to="#lien-he" topic="ve" value={p.name}>Hỏi về sản phẩm</Go>
        </article>
      ))}
    </div>
  );
}
