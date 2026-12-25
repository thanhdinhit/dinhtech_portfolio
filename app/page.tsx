import type { Metadata } from "next";
import About from "@/components/About";
import Ambience from "@/components/Ambience";
import Articles from "@/components/Articles";
import CodeDemo from "@/components/CodeDemo";
import Contact from "@/components/Contact";
import Convert from "@/components/Convert";
import Courses from "@/components/Courses";
import Ecosystem from "@/components/Ecosystem";
import Footer from "@/components/Footer";
import Go from "@/components/Go";
import Head from "@/components/Head";
import IdeaStages from "@/components/IdeaStages";
import Journey from "@/components/Journey";
import Ld from "@/components/Ld";
import LineFollower from "@/components/LineFollower";
import Models from "@/components/Models";
import Nav from "@/components/Nav";
import Products from "@/components/Products";
import Projects from "@/components/Projects";
import ResearchPanels from "@/components/ResearchPanels";
import Services from "@/components/Services";
import SignalLab from "@/components/SignalLab";
import Stats from "@/components/Stats";
import SupportDemo from "@/components/SupportDemo";
import SupportOrbit from "@/components/SupportOrbit";
import TechStack from "@/components/TechStack";
import { ARTICLES, CONTACT, DOMAINS, FAQ, PRIORITY, PROCESS, PRODUCTS, PROJECTS, TITLES } from "@/lib/content";
import { BASE, SITE } from "@/lib/paths";

export const metadata: Metadata = { alternates: { canonical: `${BASE}/` } };

const LEVELS = ["#2ff0b0", "#ffd166", "#ff5a78"];
const tone = (c: string) => ({ "--c": c }) as React.CSSProperties;

/** Thông tin cho công cụ tìm kiếm. Email và điện thoại chỉ có mặt khi đã thay bằng thông tin thật. */
const CARD = {
  "@type": "ProfessionalService", name: "DinhTech", description: TITLES.description, url: `${SITE}${BASE}/`, image: `${SITE}${BASE}/og.jpg`,
  knowsAbout: DOMAINS.map((d) => d.title), sameAs: [CONTACT.facebook, CONTACT.tiktok, CONTACT.youtube, CONTACT.linkedin, CONTACT.github].filter((u) => u && !u.includes("example.com")),
  ...(CONTACT.isSample ? {} : { email: CONTACT.email, telephone: CONTACT.phone }), ...(CONTACT.area ? { areaServed: CONTACT.area } : {}),
};

export default function Page() {
  return (
    <>
      <Ld data={CARD} />
      {FAQ.length > 0 && <Ld data={{ "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />}
      <Nav />
      <Ambience />
      <main id="noi-dung" tabIndex={-1}>
        <Journey />

        <section className="band s1" id="he-sinh-thai">
          <Head id="he-sinh-thai" />
          <Ecosystem />
          <Stats />
        </section>

        <section className="band s2" id="dich-vu">
          <Head id="dich-vu" />
          <Services />
        </section>

        {PROJECTS.length + PRODUCTS.length > 0 && (
          <section className="band s3">
            {PROJECTS.length > 0 && <div id="du-an"><Head id="du-an" /><Projects /></div>}
            {PRODUCTS.length > 0 && <div id="san-pham"><Head id="san-pham" /><Products /></div>}
          </section>
        )}

        <section className="band s4" id="xu-ly-du-lieu">
          <Head id="xu-ly-du-lieu" />
          <Convert />
        </section>

        <section className="band s5" id="cong-nghe">
          <Head id="cong-nghe" />
          <TechStack />
          <Head id="ngon-ngu" />
          <CodeDemo />
        </section>

        <section className="band s6" id="y-tuong">
          <Head id="y-tuong" />
          <IdeaStages />

          <div id="quy-trinh">
            <Head id="quy-trinh" />
            <ol className="steps">
              {PROCESS.map((p, i) => (
                <li key={p.name} className={p.gate ? "gated" : ""}>
                  <h3><span>{i + 1}</span>{p.name}</h3>
                  <p>{p.body}</p>
                  <p className="yield"><b>{p.out}</b>{p.gate && <em>{p.gate}</em>}</p>
                </li>
              ))}
            </ol>
          </div>
          <div id="hop-tac"><Head id="hop-tac" /><Models /></div>
        </section>

        <section className="band s7" id="nghien-cuu-do-an">
          <Head id="nghien-cuu-do-an" />
          <ResearchPanels />
          <SignalLab />
          <div className="after">
            <p><b>Liêm chính học thuật.</b> DinhTech hướng dẫn và xây dựng nền tảng kỹ thuật. Tác giả tự phân tích, tự viết và tự bảo vệ công trình của mình.</p>
            <Go to="#lien-he" topic="can" value="nghien-cuu">Trao đổi đề tài</Go>
          </div>
        </section>

        <section className="band s8" id="ho-tro">
          <Head id="ho-tro" />
          <SupportOrbit />
          <SupportDemo />
          <h3 className="sub">Mức độ ưu tiên khi có sự cố</h3>
          <div className="grid3 three">
            {PRIORITY.map((p) => (
              <article key={p.name} className="card tile" style={tone(LEVELS[p.level - 1])}><span className="meter" data-l={p.level} aria-hidden="true"><i /><i /><i /></span><h3>{p.name}</h3><p>{p.how}</p></article>
            ))}
          </div>
          <div className="after">
            <p>Thời hạn bảo hành và thời gian phản hồi được ghi cụ thể trong từng hợp đồng.</p>
            <Go to="#lien-he" topic="can" value="bao-tri">Yêu cầu hỗ trợ</Go>
          </div>
        </section>

        <section className="band s9" id="dao-tao-lop">
          <Head id="dao-tao-lop" />
          <LineFollower />
          <Courses />
        </section>

        <section className="band s10">
          {ARTICLES.length > 0 && <div id="bai-viet"><Head id="bai-viet" /><Articles list={ARTICLES.slice(0, 3)} more={ARTICLES.length > 3} /></div>}
          <div id="gioi-thieu"><Head id="gioi-thieu" /><About /></div>
        </section>

        <section className="band s11" id="lien-he">
          <Head id="lien-he" />
          <Contact />
        </section>
      </main>
      <Footer />
    </>
  );
}
