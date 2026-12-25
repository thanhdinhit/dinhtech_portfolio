// Được content.bat gọi. Mở trang nhập liệu trên trình duyệt để thêm, sửa, sắp xếp nội dung trong thư mục data/.
//   content.bat          mở trang nhập liệu, kèm trang xem thử
//   content.bat check    chỉ kiểm tra dữ liệu
//   content.bat logos    lấy logo cho công nghệ mới thêm trong data/stack.json
// Máy chủ này chỉ nghe trên chính máy đang chạy, không mở ra mạng và không phải là một phần của trang đưa lên github.io.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { basename, extname, join } from "node:path";
import { articleDir, check, dataDir, fileOf, icons, imageDir, read, report, root, save, scenes, slug, write } from "./data.mjs";
import { freePort, install, next, open, stop } from "./shared.mjs";

if (process.argv[2] === "check") process.exit(report() ? 0 : 1);
if (process.argv[2] === "logos") {
  const { logos } = await import("./logos.mjs"), r = await logos().catch((e) => stop(`không lấy được logo (${e.message}). Logo cũ vẫn giữ nguyên.`));
  console.log(`  ${r.count} công nghệ có logo.\n  Hiện chữ viết tắt: ${r.none.join(", ")}`);
  process.exit(0);
}
if (process.argv[2]) stop(`không có lệnh "${process.argv[2]}". Dùng: content.bat [check | logos]`);

const NAMES = ["projects", "products", "articles", "faq", "testimonials", "about", "contact"];
const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml" };
const MAX = 15 * 1024 * 1024;
mkdirSync(articleDir, { recursive: true }); mkdirSync(imageDir, { recursive: true });

const bodyFile = (id) => join(articleDir, `${id}.md`);
const bodies = () => Object.fromEntries(readdirSync(articleDir).filter((f) => f.endsWith(".md")).sort().map((f) => [f.slice(0, -3), readFileSync(join(articleDir, f), "utf8")]));
/** Dấu vân tay của tệp, để biết tệp có bị sửa ở nơi khác (VS Code, git pull) trong lúc trang nhập liệu đang mở hay không. */
const mark = (name) => createHash("sha1").update(readFileSync(fileOf(name))).update(name === "articles" ? JSON.stringify(bodies()) : "").digest("hex").slice(0, 16);
const health = () => { try { return check(); } catch (e) { return { errors: [e.message], notes: [] }; } };

const state = () => ({
  data: Object.fromEntries(NAMES.map((n) => [n, { value: read(n), mark: mark(n) }])), bodies: bodies(), scenes: scenes(), health: health(),
  domains: (({ scenes: a, others: b }) => [...a, ...b])(read("services")).filter((d) => icons().includes(d.id)).map(({ id, label, hue }) => ({ id, label, hue })),
});

class Refuse extends Error { constructor(code, text) { super(text); this.code = code; } }
const okId = (id) => typeof id === "string" && id !== "" && slug(id) === id;

function put(name, { mark: seen, value, article }) {
  if (!NAMES.includes(name)) throw new Refuse(404, "không có loại dữ liệu này");
  if (seen !== mark(name)) throw new Refuse(409, `Tệp data/${name}.json đã được sửa ở nơi khác sau khi trang này mở. Tải lại trang để lấy bản mới, rồi sửa lại.`);
  if (Array.isArray(value) !== Array.isArray(read(name)) || value === null || typeof value !== "object") throw new Refuse(400, "dữ liệu không đúng dạng");
  if (name === "articles") {
    if (!value.every((a) => okId(a?.id))) throw new Refuse(400, "địa chỉ bài viết chỉ dùng chữ thường không dấu, số và dấu gạch ngang");
    const { id, body, was } = article ?? {};
    if (id !== undefined) { if (!okId(id)) throw new Refuse(400, "địa chỉ bài viết không hợp lệ"); if (typeof body === "string" && body.trim()) save(bodyFile(id), `${body.replace(/\r\n/g, "\n").trimEnd()}\n`); }
    write(name, value);
    // Bài bị xoá hoặc đổi địa chỉ: bỏ tệp chữ cũ, trừ khi vẫn còn bài dùng nó
    if (okId(was) && !value.some((a) => a.id === was)) rmSync(bodyFile(was), { force: true });
  } else write(name, value);
  return { mark: mark(name), health: health() };
}

function picture(name, bytes) {
  const head = bytes.subarray(0, 12).toString("latin1");
  const ext = head.startsWith("\xff\xd8\xff") ? ".jpg" : head.startsWith("\x89PNG") ? ".png" : head.startsWith("RIFF") && head.endsWith("WEBP") ? ".webp" : head.startsWith("GIF8") ? ".gif" : "";
  if (!ext) throw new Refuse(400, "chỉ nhận ảnh JPG, PNG, WebP hoặc GIF");
  const stem = slug(basename(name, extname(name))) || "anh";
  let file = stem + ext;
  for (let i = 2; existsSync(join(imageDir, file)); i++) file = `${stem}-${i}${ext}`;
  writeFileSync(join(imageDir, file), bytes);
  return { path: `images/${file}` };
}

/** Mở link như một người lạ, không đăng nhập: biết ngay repo còn để riêng tư hay Drive chưa chia sẻ. */
async function visit(url) {
  if (!/^https?:\/\//.test(url)) return { ok: false, why: "link phải bắt đầu bằng https://" };
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { "user-agent": "Mozilla/5.0 (link check)" } }), host = new URL(r.url).hostname;
    r.body?.cancel().catch(() => {});
    if (/^accounts\.google\.com$/.test(host)) return { ok: false, why: "Google Drive đang bắt đăng nhập. Đổi quyền thành “Bất kỳ ai có đường liên kết”." };
    if (r.status === 404 && /github\.com$/.test(host)) return { ok: false, why: "GitHub báo không thấy. Repo có thể đang để riêng tư (private)." };
    if ([401, 403].includes(r.status)) return { ok: false, why: `trang từ chối người lạ (mã ${r.status})` };
    return r.ok ? { ok: true } : { ok: false, why: `trang báo lỗi ${r.status}` };
  } catch (e) { return { ok: false, why: e.name === "TimeoutError" ? "trang không trả lời sau 12 giây" : "không mở được, kiểm tra lại địa chỉ hoặc mạng" }; }
}

const bytesOf = async (req) => { const parts = []; let n = 0; for await (const c of req) { n += c.length; if (n > MAX) throw new Refuse(413, "tệp quá lớn, tối đa 15 MB"); parts.push(c); } return Buffer.concat(parts); };
const jsonOf = async (req) => { try { return JSON.parse((await bytesOf(req)).toString("utf8")); } catch (e) { throw e instanceof Refuse ? e : new Refuse(400, "dữ liệu gửi lên không đọc được"); } };

const port = await freePort(4321);
const hosts = [`localhost:${port}`, `127.0.0.1:${port}`];
let site = "";

const server = createServer(async (req, res) => {
  const send = (code, body, type = "application/json; charset=utf-8") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff" }); res.end(type.startsWith("application/json") ? JSON.stringify(body) : body); };
  try {
    // Chỉ trang nhập liệu này được gọi: chặn tên miền lạ trỏ về máy và chặn trang web khác gửi lệnh ghi
    if (!hosts.includes(req.headers.host ?? "")) throw new Refuse(403, "chỉ mở được từ chính máy này");
    if (req.method !== "GET" && (req.headers["x-content-editor"] !== "1" || (req.headers.origin && !hosts.includes(new URL(req.headers.origin).host)))) throw new Refuse(403, "yêu cầu không đến từ trang nhập liệu");
    const { pathname, searchParams } = new URL(req.url, `http://${hosts[0]}`), [, api, what, name] = pathname.split("/").map(decodeURIComponent);
    if (req.method === "GET") {
      if (pathname === "/") return send(200, readFileSync(join(root, "scripts", "content.html")), "text/html; charset=utf-8");
      if (pathname === "/marked.js") return send(200, readFileSync(join(root, "node_modules", "marked", "lib", "marked.umd.js")), "text/javascript; charset=utf-8");
      if (api === "images" && what) { const f = join(imageDir, basename(what)), t = TYPES[extname(f).toLowerCase()]; return t && existsSync(f) ? send(200, readFileSync(f), t) : send(404, { error: "không có ảnh này" }); }
      if (pathname === "/api/state") return send(200, state());
      if (pathname === "/api/site") return send(200, { site });
    }
    if (req.method === "PUT" && api === "api" && what === "data") return send(200, put(name, await jsonOf(req)));
    if (req.method === "POST" && pathname === "/api/image") return send(200, picture(searchParams.get("name") ?? "", await bytesOf(req)));
    if (req.method === "POST" && pathname === "/api/visit") return send(200, await visit(String((await jsonOf(req)).url ?? "")));
    send(404, { error: "không có địa chỉ này" });
  } catch (e) { send(e.code >= 400 && e.code < 600 ? e.code : 500, { error: e.message }); }
});

install();
await new Promise((ok) => server.listen(port, "127.0.0.1", ok));
const home = `http://localhost:${port}/`;
console.log(`\n> Trang nhập liệu: ${home}\n  Dữ liệu được ghi vào ${dataDir}\n  Giữ cửa sổ này mở trong lúc sửa. Xong thì nhấn Ctrl+C.`);
open(home);

// Trang xem thử: dùng lại nếu run.bat đang chạy, chưa có thì tự khởi động.
// "hmr-client" chỉ có ở chế độ phát triển; bản tĩnh không cập nhật khi sửa nên không dùng
const ours = (p) => fetch(`http://localhost:${p}/`, { signal: AbortSignal.timeout(8000) }).then(async (r) => { const t = await r.text(); return t.includes('id="he-sinh-thai"') && t.includes("hmr-client"); }).catch(() => false);
const running = await Promise.all(Array.from({ length: 10 }, async (_, i) => (await ours(3000 + i)) && 3000 + i)).then((l) => l.find(Boolean));
if (running) site = `http://localhost:${running}/`;
else {
  const p = await freePort(3000), child = spawn(process.execPath, [next, "dev", "-p", String(p)], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
  process.on("exit", () => child.kill());
  child.on("exit", () => { site = ""; });
  for (let i = 0; i < 90 && !site; i++) { await new Promise((r) => setTimeout(r, 700)); if (await ours(p)) site = `http://localhost:${p}/`; }
}
console.log(site ? `> Trang xem thử:   ${site}` : "  Chưa mở được trang xem thử. Vẫn sửa nội dung được, xem trang bằng run.bat.");
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(0));
