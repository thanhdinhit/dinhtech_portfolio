// Đọc, ghi và kiểm tra dữ liệu trong thư mục data/. Dùng chung cho content.bat, run.bat, deploy.bat và GitHub Actions.
//   node scripts/data.mjs          kiểm tra, thoát với mã 1 nếu có lỗi
import { existsSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const dataDir = join(root, "data"), articleDir = join(dataDir, "articles"), publicDir = join(root, "public"), imageDir = join(publicDir, "images");

export const fileOf = (name) => join(dataDir, `${name}.json`);
export function read(name) {
  let text;
  try { text = readFileSync(fileOf(name), "utf8").replace(/^\uFEFF/, ""); } catch { throw new Error(`data/${name}.json: không đọc được tệp này`); }
  try { return JSON.parse(text); } catch (e) {
    const at = Number(e.message.match(/position (\d+)/)?.[1]), line = Number.isFinite(at) ? `, gần dòng ${text.slice(0, at).split("\n").length}` : "";
    throw new Error(`data/${name}.json: sai cú pháp JSON${line}. Thường là thiếu hoặc thừa dấu phẩy, dấu ngoặc kép`);
  }
}

/** JSON gọn cho người đọc: danh sách ngắn và đối tượng nhỏ nằm trên một dòng. */
export function format(value, pad = "") {
  const flat = JSON.stringify(value, null, 1)?.replace(/\n\s*/g, " ") ?? "null";
  if (value === null || typeof value !== "object" || (pad && flat.length + pad.length < 118 && !flat.slice(1, -1).match(/[[{].*[[{]/))) return flat;
  const list = Array.isArray(value), keys = list ? value : Object.entries(value).filter(([, v]) => v !== undefined), next = `${pad}  `;
  if (!keys.length) return list ? "[]" : "{}";
  const rows = list ? keys.map((v) => next + format(v, next)) : keys.map(([k, v]) => `${next}${JSON.stringify(k)}: ${format(v, next)}`);
  return `${list ? "[" : "{"}\n${rows.join(",\n")}\n${pad}${list ? "]" : "}"}`;
}

/** Ghi ra tệp tạm rồi đổi tên, để mất điện giữa chừng cũng không hỏng dữ liệu. */
export function save(path, text) { writeFileSync(`${path}.tmp`, text); renameSync(`${path}.tmp`, path); }
export const write = (name, value) => save(fileOf(name), `${format(value)}\n`);

export const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");

/** Tên hình minh hoạ và biểu tượng có sẵn, lấy thẳng từ mã nguồn để không phải khai báo hai nơi. */
const source = (file) => readFileSync(join(root, "components", file), "utf8");
export const scenes = () => [...source("Scenes.tsx").match(/export const SCENES[^{]*\{([^}]*)\}/)[1].matchAll(/([\w-]+):/g)].map((m) => m[1]);
export const icons = () => [...source("icons.ts").matchAll(/^ {2}"?([\w-]+)"?: "/gm)].map((m) => m[1]);

/** Đúng cả chữ hoa chữ thường: máy chủ GitHub phân biệt, Windows thì không. */
function inPublic(path) {
  let dir = publicDir;
  for (const part of path.split("/")) { if (!existsSync(dir) || !readdirSync(dir).includes(part)) return false; dir = join(dir, part); }
  return true;
}
const isUrl = (u) => { try { return ["http:", "https:"].includes(new URL(u).protocol); } catch { return false; } };
export const isSampleUrl = (u) => { try { return /(^|\.)example\.(com|org|net)$/.test(new URL(u).hostname); } catch { return false; } };

export const LINK_TYPES = ["web", "github", "drive", "video", "file"];

/** errors: phải sửa thì mới build được. notes: vẫn chạy, nhưng nên thay trước khi cho khách xem. */
export function check() {
  const errors = [], notes = [], all = {};
  const names = ["site", "contact", "about", "services", "ecosystem", "stack", "code-samples", "projects", "products", "articles", "testimonials", "faq", "process", "research", "support", "courses"];
  for (const n of names) try { all[n] = read(n); } catch (e) { errors.push(e.message); }
  if (errors.length) return { errors, notes };
  const bad = (file, what) => errors.push(`data/${file}.json: ${what}`);
  const known = { scene: scenes(), icon: icons() };

  const filled = (v) => typeof v === "string" && v.trim() !== "";
  const list = (file, title, need, also) => {
    if (!Array.isArray(all[file])) return bad(file, "phải là một danh sách [ ... ]");
    const ids = new Set();
    all[file].forEach((x, i) => {
      const who = `mục ${i + 1}${filled(x?.[title]) ? ` "${x[title]}"` : ""}`;
      if (!x || typeof x !== "object") return bad(file, `${who} phải là { ... }`);
      for (const k of need) if (!filled(x[k])) bad(file, `${who} thiếu "${k}"`);
      if (need.includes("id") && filled(x.id)) {
        if (slug(x.id) !== x.id) bad(file, `${who}: "id" chỉ dùng chữ thường không dấu, số và dấu gạch ngang`);
        if (ids.has(x.id)) bad(file, `${who}: trùng "id" ${x.id}`);
        ids.add(x.id);
      }
      if (x.links !== undefined && !Array.isArray(x.links)) bad(file, `${who}: "links" phải là danh sách`);
      else for (const l of x.links ?? []) {
        if (!isUrl(l?.url)) bad(file, `${who}: link "${l?.url ?? ""}" phải bắt đầu bằng https://`);
        if (l?.type && !LINK_TYPES.includes(l.type)) bad(file, `${who}: loại link "${l.type}" không có. Dùng: ${LINK_TYPES.join(", ")}`);
      }
      if (x.image && !isUrl(x.image) && !inPublic(x.image)) bad(file, `${who}: không có ảnh public/${x.image} (phân biệt chữ hoa, chữ thường)`);
      for (const k of ["scene", "icon"]) if (x[k] && !known[k].includes(x[k])) bad(file, `${who}: "${k}" là "${x[k]}" nhưng không có. Dùng một trong: ${known[k].join(", ")}`);
      also?.(x, who);
    });
    const shown = all[file].filter((x) => x && !x.hidden), fake = shown.filter((x) => x.sample).length, links = shown.flatMap((x) => x.links ?? []).filter((l) => isSampleUrl(l?.url)).length;
    if (fake) notes.push(`data/${file}.json: ${fake} mục vẫn là dữ liệu mẫu`);
    if (links) notes.push(`data/${file}.json: ${links} link vẫn là link mẫu (example.com)`);
  };
  const texts = (file, x, who, keys) => { for (const k of keys) if (!Array.isArray(x[k]) || x[k].some((t) => typeof t !== "string")) bad(file, `${who}: "${k}" phải là danh sách chữ`); };

  list("projects", "name", ["id", "name", "body"], (x, who) => { texts("projects", x, who, ["fields", "stack"]); if (Array.isArray(x.fields) && !x.fields.length) bad("projects", `${who}: cần ít nhất một nhóm trong "fields"`);
    if (x.solution !== undefined) texts("projects", x, who, ["solution"]);
    if (x.gallery !== undefined && !Array.isArray(x.gallery)) bad("projects", `${who}: "gallery" phải là danh sách`);
    else for (const g of x.gallery ?? []) if (!filled(g?.src) || (!isUrl(g.src) && !inPublic(g.src))) bad("projects", `${who}: không có ảnh public/${g?.src ?? ""} trong "gallery" (phân biệt chữ hoa, chữ thường)`);
  });
  list("products", "name", ["id", "name", "body"]);
  list("articles", "title", ["id", "title", "summary", "date"], (x, who) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.date ?? "") || Number.isNaN(Date.parse(x.date))) bad("articles", `${who}: "date" viết dạng 2026-12-25`);
    if (!x.links?.length && !(existsSync(articleDir) && readdirSync(articleDir).includes(`${x.id}.md`))) bad("articles", `${who}: cần tệp data/articles/${x.id}.md, hoặc một link tới bài ở trang khác`);
  });
  list("faq", "q", ["q", "a"]);
  list("testimonials", "name", ["quote", "name"]);

  const { contact, about, services, ecosystem, stack } = all;
  if (contact.isSample) notes.push("data/contact.json: email, điện thoại vẫn là mẫu. Chạy run.bat config hoặc content.bat để thay");
  for (const k of ["email", "phone"]) if (!filled(contact[k])) bad("contact", `thiếu "${k}"`);
  const pages = ["facebook", "tiktok", "youtube", "linkedin", "github"];
  for (const k of pages) if (contact[k] && !isUrl(contact[k])) bad("contact", `"${k}" phải bắt đầu bằng https://`);
  const fakes = [...pages, "zalo"].filter((k) => isSampleUrl(contact[k]));
  if (fakes.length) notes.push(`data/contact.json: link mẫu ở ${fakes.join(", ")}. Kênh nào không dùng thì để trống`);
  if (about.image && !isUrl(about.image) && !inPublic(about.image)) bad("about", `không có ảnh public/${about.image}`);
  if (about.cv && !isUrl(about.cv)) bad("about", `"cv" phải là link bắt đầu bằng https://`);
  if (!about.image) notes.push("data/about.json: chưa có ảnh của bạn");

  // Camera 3D bay theo đúng chín lĩnh vực này
  if (services.scenes?.length !== 9) bad("services", `"scenes" phải giữ đúng 9 lĩnh vực vì camera 3D bay theo thứ tự này`);
  const domains = new Set([...(services.scenes ?? []), ...(services.others ?? [])].map((d) => d.id));
  for (const d of domains) if (!known.icon.includes(d)) bad("services", `lĩnh vực "${d}" chưa có biểu tượng trong components/icons.ts`);
  for (const d of [...(services.scenes ?? []), ...(services.others ?? [])]) {
    if (!filled(d.body) || !filled(d.send) || !filled(d.out) || !Array.isArray(d.tools) || !d.groups?.length) { bad("services", `lĩnh vực "${d.id}" cần đủ: body, groups, send, out, tools`); continue; }
    for (const g of d.groups) if (!filled(g.name) || !known.icon.includes(g.icon) || !Array.isArray(g.items) || !g.items.length) bad("services", `lĩnh vực "${d.id}", nhóm "${g.name}": cần "items" và "icon" có trong components/icons.ts`);
  }
  const nodes = new Set((ecosystem.layers ?? []).flatMap((l) => l.nodes.map((n) => n.id)));
  for (const n of (ecosystem.layers ?? []).flatMap((l) => l.nodes)) {
    if (!domains.has(n.domain)) bad("ecosystem", `nút "${n.name}" trỏ tới lĩnh vực "${n.domain}" không có trong services.json`);
    if (!known.icon.includes(n.id)) bad("ecosystem", `nút "${n.id}" chưa có biểu tượng trong components/icons.ts`);
  }
  for (const f of ecosystem.flows ?? []) for (const id of f.path.flat()) if (!nodes.has(id)) bad("ecosystem", `tình huống "${f.name}" đi qua nút "${id}" không có trong "layers"`);
  if (!Array.isArray(stack) || stack.some((l) => !filled(l.name) || !Array.isArray(l.groups) || l.groups.some((g) => !filled(g.group) || !Array.isArray(g.items)))) bad("stack", `mỗi lớp cần "name" và "groups", mỗi nhóm cần "group" và "items"`);
  else for (const l of stack) { if (!known.icon.includes(l.icon)) bad("stack", `lớp "${l.name}": không có biểu tượng "${l.icon}"`); if (!domains.has(l.domain)) bad("stack", `lớp "${l.name}": không có lĩnh vực "${l.domain}"`); }
  for (const m of all.process.models ?? []) if (["name", "body", "when", "fee", "start"].some((k) => !filled(m[k])) || !Array.isArray(m.get)) bad("process", `hình thức hợp tác "${m.name}" cần đủ: body, when, get, fee, start`);
  return { errors, notes };
}

/** In kết quả ra cửa sổ lệnh. Trả về false nếu có lỗi. */
export function report() {
  const { errors, notes } = check();
  for (const e of errors) console.error(`  Lỗi  ${e}`);
  for (const n of notes) console.log(`  Nhớ thay  ${n}`);
  if (!errors.length && !notes.length) console.log("  Dữ liệu đầy đủ, không có lỗi.");
  return !errors.length;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(report() ? 0 : 1);
