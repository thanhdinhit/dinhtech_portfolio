import { SECTIONS } from "@/lib/content";

/** Tiêu đề một phần, chữ lấy từ data/site.json theo `id`. Nút tròn nối vào trục dữ liệu chạy dọc trang. `page`: tiêu đề của cả trang. */
export default function Head({ id, page }: { id: string; page?: boolean }) {
  const { title, lead } = SECTIONS[id], Tag = page ? "h1" : "h2";
  return <div className="head"><Tag>{title}</Tag><p>{lead}</p></div>;
}
