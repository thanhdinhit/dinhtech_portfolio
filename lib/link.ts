import { BASE } from "./paths";

/**
 * Nối các phần của trang với nhau: bấm ở một phần thì phần khác đổi theo.
 *   dich-vu   mở đúng lĩnh vực trong danh mục dịch vụ
 *   du-an     lọc dự án theo lĩnh vực
 *   can       chọn sẵn lĩnh vực trong mục liên hệ
 *   ve        ghi sẵn tên dự án, sản phẩm đang quan tâm vào phần mô tả
 * Từ trang khác (bài viết, chi tiết dự án) thì giá trị đi theo địa chỉ: /?ve=Ten-du-an#lien-he
 */
export type Topic = "dich-vu" | "du-an" | "can" | "ve";

export const send = (topic: Topic, value: string) => window.dispatchEvent(new CustomEvent(`dt:${topic}`, { detail: value }));

export const jump = (topic: Topic, value: string, hash: string) => `${BASE}/?${topic}=${encodeURIComponent(value)}${hash}`;

export function listen(topic: Topic, run: (value: string) => void) {
  const first = new URLSearchParams(location.search).get(topic);
  if (first) run(first.slice(0, 120));
  const f = (e: Event) => run((e as CustomEvent<string>).detail);
  window.addEventListener(`dt:${topic}`, f);
  return () => window.removeEventListener(`dt:${topic}`, f);
}
