import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Frame from "@/components/Frame";
import Go from "@/components/Go";
import Head from "@/components/Head";
import Ld from "@/components/Ld";
import Links from "@/components/Links";
import Logo from "@/components/Logo";
import Picture from "@/components/Picture";
import ProjectCard from "@/components/ProjectCard";
import Projects from "@/components/Projects";
import { detailed, projectPath, PROJECTS, SECTIONS } from "@/lib/content";
import { asset, BASE, SITE } from "@/lib/paths";
import { spans } from "@/lib/spans";

// /du-an/ là toàn bộ dự án, /du-an/<id>/ là một dự án có nhập bài toán, cách giải quyết hoặc ảnh
type Props = { params: Promise<{ slug?: string[] }> };
const PAGES = PROJECTS.filter(detailed);
export const dynamicParams = false;
export const generateStaticParams = () => [{ slug: [] }, ...PAGES.map((p) => ({ slug: [p.id] }))];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, p = PAGES.find((x) => x.id === slug?.[0]);
  const title = p?.name ?? SECTIONS["du-an"].title, description = p?.body ?? SECTIONS["du-an"].lead, url = BASE + (p ? projectPath(p) : "/du-an/");
  // Dự án mẫu không phải công trình thật nên không đưa lên kết quả tìm kiếm
  const fake = p ? p.sample : PROJECTS.every((x) => x.sample);
  return { title, description, alternates: { canonical: url }, ...(fake ? { robots: { index: false, follow: true } } : {}), openGraph: { title, description, url, locale: "vi_VN", type: p ? "article" : "website", images: [p?.image ? asset(p.image) : `${BASE}/og.jpg`] } };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!slug?.length) return <Frame here="du-an"><section className="band s3 lone"><Head id="du-an" page /><Projects away /></section></Frame>;
  const p = PAGES.find((x) => x.id === slug[0]);
  if (!p || slug.length > 1) notFound();

  // Dự án gần nhất về lĩnh vực đứng trước
  const near = (x: typeof p) => x.fields.filter((f) => p.fields.includes(f)).length;
  const others = PROJECTS.filter((x) => x !== p).sort((a, b) => near(b) - near(a)).slice(0, 3), span = spans(others.length, 3);
  const facts = [["Khách hàng", p.client], ["Phạm vi thực hiện", p.made], ["Thời gian", p.time], ["Năm", p.year]].filter(([, v]) => v);

  return (
    <Frame here="du-an">
      <Ld data={{ "@type": "BreadcrumbList", itemListElement: [["DinhTech", "/"], [SECTIONS["du-an"].title, "/du-an/"], [p.name, projectPath(p)]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE}${BASE}${path}` })) }} />
      <article className="study">
        <nav className="trail" aria-label="Vị trí trang"><a href={`${BASE}/`}>Trang chủ</a><a href={`${BASE}/du-an/`}>{SECTIONS["du-an"].title}</a><span aria-current="page">{p.name}</span></nav>
        <div className="lede">
          <header>
            <h1>{p.name}</h1>
            <p>{p.body}</p>
          </header>
          <div className="pic"><Picture item={p} alt={p.name} />{p.sample && <span className="mau">Mẫu</span>}</div>
        </div>
        <div className="told">
          <div>
            {p.sample && <p className="hedge">Dự án mẫu, minh hoạ cách DinhTech tiếp cận một bài toán. Đây chưa phải sản phẩm đã bàn giao.</p>}
            {p.problem && <section><h2>Bài toán</h2><p>{p.problem}</p></section>}
            {!!p.solution?.length && <section><h2>Cách giải quyết</h2><ul>{p.solution.map((t) => <li key={t}>{t}</li>)}</ul></section>}
            {p.result && <section><h2>Kết quả</h2><p className="won">{p.result}</p></section>}
          </div>
          <aside className="card">
            {!!facts.length && <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            {!!p.stack.length && <><h2>Công nghệ</h2><ul>{p.stack.map((t) => <li key={t}><Logo name={t} />{t}</li>)}</ul></>}
            {!!p.links?.length && <><h2>Xem thêm</h2><Links links={p.links} of={p.name} /></>}
            <Go to="#lien-he" topic="ve" value={p.name} away className="btn glow">Trao đổi dự án tương tự</Go>
          </aside>
        </div>
        {!!p.gallery?.length && <section className="shots"><h2>Hình ảnh</h2><div>{p.gallery.map((g) => <figure key={g.src}><a href={asset(g.src)} target="_blank" rel="noopener noreferrer"><img src={asset(g.src)} alt={g.alt || p.name} loading="lazy" decoding="async" /></a>{g.alt && <figcaption>{g.alt}</figcaption>}</figure>)}</div></section>}
      </article>
      {!!others.length && <section className="band s3 lone"><h2>Dự án khác</h2><div className="works">{others.map((x, i) => <ProjectCard key={x.id} p={x} span={span[i]} away />)}</div></section>}
    </Frame>
  );
}
