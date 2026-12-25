/** Tiền tố "/ten-repo" khi trang chạy trên github.io, để trống ở nơi khác. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** Đường dẫn ảnh: "images/a.webp" nằm trong public/, hoặc một địa chỉ https:// đầy đủ. */
export const asset = (path: string) => (/^https?:/.test(path) ? path : `${BASE}/${path.replace(/^\//, "")}`);

/** Liên kết tới một phần của trang chủ. `away`: đang ở trang khác, ví dụ trang bài viết. */
export const at = (id: string, away?: boolean) => `${away ? `${BASE}/` : ""}#${id}`;
