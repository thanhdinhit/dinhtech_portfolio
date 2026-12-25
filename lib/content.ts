// Nạp dữ liệu từ thư mục data/. Muốn sửa chữ trên trang thì sửa trong data/ hoặc chạy content.bat, không sửa ở đây.

import about from "@/data/about.json";
import articles from "@/data/articles.json";
import samples from "@/data/code-samples.json";
import contact from "@/data/contact.json";
import courses from "@/data/courses.json";
import ecosystem from "@/data/ecosystem.json";
import faq from "@/data/faq.json";
import products from "@/data/products.json";
import projects from "@/data/projects.json";
import research from "@/data/research.json";
import services from "@/data/services.json";
import site from "@/data/site.json";
import stack from "@/data/stack.json";
import support from "@/data/support.json";
import testimonials from "@/data/testimonials.json";
import workflow from "@/data/process.json";

// scripts/data.mjs kiểm tra dữ liệu trước mỗi lần build, nên ở đây chỉ cần gán kiểu
const as = <T,>(v: unknown) => v as T;

export type Domain = {
  id: string;
  /** Nhãn ngắn gắn trên bo mạch 3D và trong các danh sách chọn */
  label: string;
  title: string;
  /** Màu nhấn */
  hue: string;
  /** Nhóm dự án gần nhất, dùng cho nút "Xem dự án liên quan" */
  field: string;
  body: string;
  /** Ba nhóm việc, mỗi nhóm vài việc cụ thể */
  groups: { name: string; icon: string; items: string[] }[];
  /** Khách hàng cần gửi gì, và nhận về gì */
  send: string;
  out: string;
  tools: string[];
};
/** Lĩnh vực có cảnh 3D riêng: thêm đoạn dẫn, bốn điểm chính và màu nền. */
export type Skill = Domain & { does: string[]; bg: string };

/** `type` để trống thì tự nhận theo địa chỉ. */
export type Link = { url: string; type?: string; label?: string };
/** Hình của thẻ, ưu tiên theo thứ tự: ảnh thật, hình minh hoạ có sẵn, hình tạo từ biểu tượng. */
export type Pictured = { id: string; image?: string; scene?: string; icon?: string };
type Item = Pictured & { links?: Link[]; sample?: boolean; hidden?: boolean };

export type Project = Item & {
  name: string; body: string; made?: string; result?: string; year?: string; fields: string[]; stack: string[];
  /** Phần dưới đây chỉ hiện ở trang chi tiết /du-an/<id>/ */
  problem?: string; solution?: string[]; client?: string; time?: string; gallery?: { src: string; alt?: string }[];
};
export type Product = Item & { name: string; kind?: string; body: string; price?: string };
export type Article = Item & { title: string; summary: string; date: string; tag?: string };

const shown = <T extends { hidden?: boolean }>(v: unknown) => as<T[]>(v).filter((x) => !x.hidden);

export const TITLES = { title: site.title, description: site.description, share: site.share };
export const HERO = site.hero;
export const SECTIONS = as<Record<string, { title: string; lead: string }>>(site.sections);
export const CONTACT = contact;
/** Kênh liên hệ ở cuối trang: [mã logo, tên, địa chỉ]. Mục để trống thì không hiện. */
export const SOCIAL = ([
  ["facebook", "Facebook", contact.facebook], ["tiktok", "TikTok", contact.tiktok], ["youtube", "YouTube", contact.youtube],
  ["gmail", "Gmail", `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contact.email)}`],
  ["linkedin", "LinkedIn", contact.linkedin], ["github", "GitHub", contact.github],
] as [string, string, string][]).filter(([, , url]) => url);
export const ABOUT = as<{ name: string; role: string; image: string; cv: string; body: string; points: [string, string][]; credentials: { name: string; note?: string; url?: string }[] }>(about);

/** Thứ tự khớp với thứ tự camera trong components/board/scene.ts */
export const SKILLS = as<Skill[]>(services.scenes);
const every = [...SKILLS, ...as<Domain[]>(services.others)];
const place = (id: string) => { const i = services.order.indexOf(id); return i < 0 ? 999 : i; };
/** Toàn bộ lĩnh vực, theo thứ tự hiện trong danh mục dịch vụ và mục liên hệ. */
export const DOMAINS: Domain[] = every.sort((a, b) => place(a.id) - place(b.id));

/** Sáu lớp công nghệ, mỗi lớp gồm vài nhóm. Tên không có logo thì hiện chữ viết tắt. */
export const STACK = stack;
export const PROJECTS = shown<Project>(projects);
/** Các nhóm để lọc, lấy từ chính các dự án đang có. */
export const FIELDS = [...new Set(PROJECTS.flatMap((p) => p.fields))];
export const PRODUCTS = shown<Product>(products);
export const ARTICLES = shown<Article>(articles).sort((a, b) => b.date.localeCompare(a.date));
export const FAQ = shown<{ q: string; a: string; hidden?: boolean }>(faq);
export const TESTIMONIALS = shown<{ quote: string; name: string; role?: string; image?: string; hidden?: boolean }>(testimonials);

export const STAGES = workflow.stages;
/** `gate`: điểm khách hàng duyệt trước khi dự án đi tiếp. */
export const PROCESS = as<{ name: string; body: string; out: string; gate?: string }[]>(workflow.steps);
export const MODELS = workflow.models;
export const RESEARCH = research;
export const SUPPORT = support.services;
/** `level` 3 là khẩn cấp nhất. */
export const PRIORITY = as<{ name: string; level: 1 | 2 | 3; how: string }[]>(support.priority);
export const COURSES = courses;

/** Cùng một bài toán tưới vườn: bật bơm khi độ ẩm dưới 35%, tắt khi trên 60%. */
export const SAMPLES = samples.map((s) => ({ ...s, code: s.code.join("\n") }));

/** Bốn tầng của hệ sinh thái. `domain` là lĩnh vực được mở khi bấm vào. */
export const LAYERS = ecosystem.layers;
/** `path`: các chặng dữ liệu đi qua, mỗi chặng thuộc một tầng ở trên. */
export const FLOWS = as<{ name: string; body: string; path: string[][] }[]>(ecosystem.flows);

// Phần chưa có dữ liệu thì không hiện, và cũng không có trong menu
const empty = new Set([!PROJECTS.length && "du-an", !PRODUCTS.length && "san-pham", !ARTICLES.length && "bai-viet"]);
const menu = (v: unknown) => as<[string, string][]>(v).filter(([id]) => !empty.has(id));
export const MENU = menu(site.menu);
export const FOOTER = menu(site.footer);
export const hasSample = [...PROJECTS, ...PRODUCTS].some((p) => p.sample);

/** 2026-12-25 thành 25/12/2026 */
export const day = (iso: string) => iso.split("-").reverse().join("/");
export const articlePath = (a: Article) => `/bai-viet/${a.id}/`;
export const projectPath = (p: Project) => `/du-an/${p.id}/`;
/** Dự án có trang chi tiết khi đã nhập bài toán, cách giải quyết hoặc ảnh. */
export const detailed = (p: Project) => !!(p.problem || p.solution?.length || p.gallery?.length);
