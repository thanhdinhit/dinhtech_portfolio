"use client";

import { useEffect, useState } from "react";
import { CONTACT, DOMAINS } from "@/lib/content";
import { listen } from "@/lib/link";

const NEEDS = [...DOMAINS.map((s) => ({ id: s.id, label: s.label })), { id: "bao-tri", label: "Bảo trì, hỗ trợ" }];
/** "0900 555 000" thành link mở khung chat Zalo; link có sẵn thì giữ nguyên */
const ZALO = CONTACT.zalo && (/^https?:/.test(CONTACT.zalo) ? CONTACT.zalo : `https://zalo.me/${CONTACT.zalo.replace(/\D/g, "")}`);
/** Hiện dạng "github.com/ten". Đã có email, điện thoại thật thì không để lộ link GitHub mẫu */
const GITHUB = !CONTACT.isSample && /\/\/example\./.test(CONTACT.github) ? "" : CONTACT.github;
const ASK = "Tôi muốn hỏi về: ";
const WHEN = ["Sớm nhất có thể", "Trong 1 đến 3 tháng", "Đang tìm hiểu, cần tư vấn"];

export default function Contact() {
  const [need, setNeed] = useState<string[]>([]);
  const [who, setWho] = useState("");
  const [back, setBack] = useState("");
  const [what, setWhat] = useState("");
  const [when, setWhen] = useState(WHEN[1]);
  const [done, setDone] = useState("");
  // Đi tới đây từ một phần khác thì lĩnh vực của phần đó được chọn sẵn
  useEffect(() => listen("can", (id) => { const n = NEEDS.find((d) => d.id === id); if (n) setNeed((o) => (o.includes(n.label) ? o : [...o, n.label])); }), []);
  // Đi tới từ một thẻ dự án hoặc sản phẩm: ghi sẵn tên, nhưng không đè lên chữ khách đã gõ
  useEffect(() => listen("ve", (name) => setWhat((o) => (!o.trim() || o.startsWith(ASK) ? ASK + name : o))), []);

  const text = [
    who.trim() ? `Chào DinhTech, tôi là ${who.trim()}.` : "Chào DinhTech,",
    `Tôi quan tâm: ${need.length ? need.join("; ") : "cần tư vấn thêm"}.`,
    what.trim() ? (what.startsWith(ASK) ? what.trim() : `Dự án: ${what.trim()}`) : "",
    `Thời điểm: ${when.toLowerCase()}.`,
    back.trim() ? `Liên hệ lại: ${back.trim()}` : "",
  ].filter(Boolean).join("\n");

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone("Đã sao chép. Dán vào khung chat Zalo hoặc email để gửi."); }
    catch { setDone("Trình duyệt chặn sao chép tự động. Vui lòng bôi đen đoạn tin và chép tay."); }
  };

  return (
    <div className="contact">
      <form onSubmit={(e) => { e.preventDefault(); copy(); }}>
        <fieldset>
          <legend>Lĩnh vực quan tâm</legend>
          {NEEDS.map((s) => (
            <label key={s.id} className="chip">
              <input type="checkbox" id={`can-${s.id}`} checked={need.includes(s.label)} onChange={(e) => setNeed(e.target.checked ? [...need, s.label] : need.filter((n) => n !== s.label))} />
              <span>{s.label}</span>
            </label>
          ))}
        </fieldset>
        <label htmlFor="mo-ta">Mô tả dự án</label>
        <textarea id="mo-ta" rows={3} value={what} onChange={(e) => setWhat(e.target.value)} placeholder="Ví dụ: đồ án giám sát chất lượng nước bằng LoRa, cần tư vấn phần cứng" />
        <div className="pair">
          <label htmlFor="ten">Tên bạn, đơn vị<input id="ten" name="name" autoComplete="name" maxLength={120} value={who} onChange={(e) => setWho(e.target.value)} placeholder="Ví dụ: Lan, xưởng bao bì" /></label>
          <label htmlFor="lien-lai">Điện thoại hoặc email<input id="lien-lai" maxLength={120} value={back} onChange={(e) => setBack(e.target.value)} placeholder="Để nhận trả lời" /></label>
        </div>
        <label htmlFor="khi-nao">Thời điểm mong muốn</label>
        <select id="khi-nao" value={when} onChange={(e) => setWhen(e.target.value)}>{WHEN.map((w) => <option key={w}>{w}</option>)}</select>
      </form>

      <div className="note card">
        <p className="msg">{text}</p>
        <p className="acts">
          {ZALO && <a className="btn glow" href={ZALO} target="_blank" rel="noopener noreferrer" onClick={copy}>Chép và mở Zalo</a>}
          <button className={`btn ${ZALO ? "line" : "glow"}`} type="button" onClick={copy}>Sao chép nội dung</button>
          <a className="btn line" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent("Trao đổi công việc")}&body=${encodeURIComponent(text)}`}>Mở email</a>
        </p>
        <p role="status">{done}</p>
        <p className="quiet">Trang không lưu và không gửi đi những gì bạn nhập. Nội dung chỉ tới DinhTech khi bạn tự gửi tin nhắn.</p>
        <dl>
          <dt>Email</dt><dd><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></dd>
          <dt>Điện thoại{ZALO && ", Zalo"}</dt><dd><a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}>{CONTACT.phone}</a></dd>
          {GITHUB && <><dt>GitHub</dt><dd><a href={GITHUB} target="_blank" rel="noopener noreferrer">{GITHUB.replace(/^https?:\/\/(www\.)?|\/$/g, "")}</a></dd></>}
          {CONTACT.area && <><dt>Khu vực</dt><dd>{CONTACT.area}</dd></>}
        </dl>
        {CONTACT.isSample && <small>{process.env.NODE_ENV === "development" ? "Thông tin liên hệ mẫu, chạy content.bat để thay" : "Thông tin liên hệ mẫu, đang chờ cập nhật"}</small>}
      </div>
    </div>
  );
}
