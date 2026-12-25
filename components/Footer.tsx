import { CONTACT, DOMAINS, FOOTER, HERO, SOCIAL } from "@/lib/content";
import { at } from "@/lib/paths";
import Go from "./Go";
import { Glyph } from "./Logo";
import { Logo } from "./Nav";

/** LinkedIn không có trong bộ logo nên vẽ riêng. */
const LinkedIn = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9h3.9v11.5H3.5zM5.45 3.3a2.25 2.25 0 110 4.5 2.25 2.25 0 010-4.5zM9.8 9h3.700v1.600c.6-1.100 2-1.900 3.700-1.900 3.300 0 4.300 2 4.300 5.200v6.600h-3.900v-5.900c0-1.600-.4-2.700-1.800-2.700-1.500 0-2.100 1.100-2.100 2.700v5.900H9.800z" /></svg>;

export default function Footer({ away }: { away?: boolean }) {
  return (
    <footer>
      <div className="foot">
        <div>
          <Logo away={away} />
          <p>{HERO.lead} {HERO.shine}.</p>
          <a className="btn line" href={at("lien-he", away)}>Khởi động dự án</a>
        </div>
        <nav aria-labelledby="chan-dich-vu">
          <h2 id="chan-dich-vu">Dịch vụ</h2>
          <ul className="two">{DOMAINS.map((d) => <li key={d.id}><Go to="#dich-vu" topic="dich-vu" value={d.id} away={away} className="">{d.label}</Go></li>)}</ul>
        </nav>
        <nav aria-labelledby="chan-trang">
          <h2 id="chan-trang">Khám phá</h2>
          <ul>{FOOTER.filter(([id]) => !["dich-vu", "lien-he"].includes(id)).map(([id, t]) => <li key={id}><a href={at(id, away)}>{t}</a></li>)}</ul>
        </nav>
        <div>
          <h2>Kết nối</h2>
          {/* Thông tin mẫu thì không hiện ở đây, tránh khách gọi nhầm số */}
          {!CONTACT.isSample && <p className="reach"><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}>{CONTACT.phone}</a>{CONTACT.area && <span>{CONTACT.area}</span>}</p>}
          <ul className="social" aria-label="Kênh liên hệ">
            {SOCIAL.map(([id, name, url]) => <li key={id}><a href={url} target="_blank" rel="noopener noreferrer" data-id={id}>{id === "linkedin" ? <LinkedIn /> : <Glyph id={id} />}{name}</a></li>)}
          </ul>
        </div>
      </div>
      <p className="base">© {new Date().getFullYear()} DinhTech<a href={away ? "#noi-dung" : "#top"}>Lên đầu trang</a></p>
    </footer>
  );
}
