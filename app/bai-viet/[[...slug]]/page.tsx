import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { marked } from "marked";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Articles from "@/components/Articles";
import Frame from "@/components/Frame";
import Head from "@/components/Head";
import Ld from "@/components/Ld";
import Picture from "@/components/Picture";
import { ABOUT, ARTICLES, articlePath, day, SECTIONS } from "@/lib/content";
import { asset, at, BASE, SITE } from "@/lib/paths";

// /bai-viet/ là danh sách, /bai-viet/<id>/ là một bài. Bài chỉ có link ra ngoài thì không có trang riêng.
type Props = { params: Promise<{ slug?: string[] }> };
const PAGES = ARTICLES.filter((a) => !a.links?.length);
export const dynamicParams = false;
export const generateStaticParams = () => [{ slug: [] }, ...PAGES.map((a) => ({ slug: [a.id] }))];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, a = PAGES.find((x) => x.id === slug?.[0]);
  const title = a?.title ?? SECTIONS["bai-viet"].title, description = a?.summary ?? SECTIONS["bai-viet"].lead, url = BASE + (a ? articlePath(a) : "/bai-viet/");
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, locale: "vi_VN", type: a ? "article" : "website", images: [a?.image ? asset(a.image) : `${BASE}/og.jpg`] } };
}

/** Ảnh "images/a.webp" và link "#du-an" trong bài được viết ngắn gọn, ở đây đổi thành đường dẫn đúng của trang. */
async function html(id: string) {
  const text = await readFile(join(process.cwd(), "data", "articles", `${id}.md`), "utf8");
  return marked.parse(text.replace(/^\uFEFF/, ""), {
    async: false,
    walkTokens: (t) => {
      if (t.type === "image") t.href = asset(t.href);
      if (t.type === "link" && t.href.startsWith("#")) t.href = `${BASE}/${t.href}`;
    },
  }).replaceAll("<table>", '<div class="sheetwrap"><table>').replaceAll("</table>", "</table></div>").replaceAll("<img ", '<img loading="lazy" ');
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!slug?.length) return <Frame here="bai-viet"><section className="band s10 lone"><Head id="bai-viet" page /><Articles list={ARTICLES} /></section></Frame>;
  const a = PAGES.find((x) => x.id === slug[0]);
  if (!a || slug.length > 1) notFound();
  const others = ARTICLES.filter((x) => x !== a).slice(0, 3);
  return (
    <Frame here="bai-viet">
      <Ld data={{ "@type": "BlogPosting", headline: a.title, description: a.summary, datePublished: a.date, inLanguage: "vi", mainEntityOfPage: `${SITE}${BASE}${articlePath(a)}`, image: a.image ? new URL(asset(a.image), SITE).href : `${SITE}${BASE}/og.jpg`, author: { "@type": "Organization", name: ABOUT.name, url: `${SITE}${BASE}/` } }} />
      <article className="post">
        <nav className="trail" aria-label="Vị trí trang"><a href={`${BASE}/`}>Trang chủ</a><a href={`${BASE}/bai-viet/`}>{SECTIONS["bai-viet"].title}</a></nav>
        <header>
          <p className="kind">{a.tag && <span>{a.tag}</span>}<time dateTime={a.date}>{day(a.date)}</time>{a.sample && <span className="mau">Mẫu</span>}</p>
          <h1>{a.title}</h1>
          <p>{a.summary}</p>
        </header>
        <div className="pic"><Picture item={a} alt="" /></div>
        <div className="prose" dangerouslySetInnerHTML={{ __html: await html(a.id) }} />
        <aside><p>Bạn đang chuẩn bị một dự án tương tự?</p><a className="btn glow" href={at("lien-he", true)}>Trao đổi với DinhTech</a></aside>
      </article>
      {others.length > 0 && <section className="band s10 lone"><h2>Bài khác</h2><Articles list={others} /></section>}
    </Frame>
  );
}
