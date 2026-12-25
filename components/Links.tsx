import type { Link } from "@/lib/content";

/** Loại link: [tên hiện trên nút, biểu tượng nét 24x24] */
const KINDS: Record<string, [string, string]> = {
  web: ["Trang web", "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"],
  github: ["GitHub", "M9 19c-4 1.3-4-2-6-2.5M15 21v-3.2a3 3 0 00-.8-2.2c2.8-.3 5.8-1.4 5.8-6a4.7 4.7 0 00-1.3-3.2 4.3 4.3 0 00-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 00-6.2 0C6.6 2.9 5.6 3.2 5.6 3.2a4.3 4.3 0 00-.1 3.2A4.7 4.7 0 004.2 9.6c0 4.6 3 5.7 5.8 6a3 3 0 00-.8 2.2V21"],
  drive: ["Google Drive", "M9 4h6l6.5 11h-6zM9 4L2.5 15l3 5L12 9M5.5 20h13l3-5h-13"],
  video: ["Video", "M3 5h18v14H3zM10 9l5 3-5 3z"],
  file: ["Tài liệu", "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"],
};

function kind({ type, url }: Link) {
  if (type && KINDS[type]) return type;
  if (/\/\/([\w-]+\.)?github\.com/i.test(url)) return "github";
  if (/\/\/(drive|docs)\.google\.com/i.test(url)) return "drive";
  if (/youtu\.?be|vimeo\.com|tiktok\.com/i.test(url)) return "video";
  return /\.(pdf|docx?|xlsx?|pptx?|zip)($|\?)/i.test(url) ? "file" : "web";
}

/** Các nút mở trang web, GitHub, Google Drive... của một dự án, luôn mở ở thẻ mới. `detail`: trang chi tiết trên chính trang này. */
export default function Links({ links, of, detail }: { links: Link[]; of: string; detail?: string }) {
  return (
    <p className="refs">
      {detail && <a className="full" href={detail} aria-label={`Chi tiết: ${of}`}>Chi tiết</a>}
      {links.map((l) => {
        const [name, icon] = KINDS[kind(l)], text = l.label || name;
        return <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={`${text}: ${of}, mở thẻ mới`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>{text}</a>;
      })}
    </p>
  );
}

/** Tên thẻ. Có link thì bấm vào chỗ nào trên thẻ cũng mở link đó. */
export function Title({ href, out, children }: { href?: string; out?: boolean; children: React.ReactNode }) {
  if (!href) return <h3>{children}</h3>;
  return <h3><a className="whole" href={href} {...(out ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}<svg viewBox="0 0 24 24" aria-hidden="true"><path d={out ? "M7 17L17 7M9 7h8v8" : "M4 12h15M13 6l6 6-6 6"} /></svg></a></h3>;
}
