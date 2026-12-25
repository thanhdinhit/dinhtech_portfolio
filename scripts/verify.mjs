// Kiểm tra trang đã build trước khi đưa lên GitHub Pages, hoặc trang đang chạy trên mạng.
//   node scripts/verify.mjs out /ten-repo                     kiểm tra thư mục out
//   node scripts/verify.mjs https://ten.github.io/ten-repo/   kiểm tra trang đã đăng
// Mọi tệp trang cần (mã, kiểu chữ, hình, mã 3D tải sau) phải có thật, đúng tiền tố và đúng chữ hoa thường.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** Các đường dẫn nội bộ có trong một tệp HTML, CSS hoặc JS. */
function refs(text, base, js) {
  const found = new Set();
  if (!js) for (const [, u] of text.matchAll(/(?:href|src)="([^"#]+)"/g)) found.add(u);
  if (!js) for (const [, u] of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) found.add(u);
  // Tên mảnh mã được tải khi chạy, ví dụ cảnh 3D: "static/chunks/abc.js"
  for (const [, u] of text.matchAll(/["'](?:\/_next\/)?(static\/(?:chunks|media)\/[\w.~\-/]+\.(?:js|css|woff2))["']/g)) found.add(`${base}/_next/${u}`);
  return [...found].map((u) => u.replaceAll("&amp;", "&")).filter((u) => !/^(data:|mailto:|tel:|https?:|blob:)/.test(u));
}

const clean = (u) => decodeURIComponent(u.split(/[?#]/)[0]);

/** Đúng cả chữ hoa thường: máy chủ GitHub phân biệt, Windows thì không. */
function exact(root, path) {
  let dir = root;
  for (const part of path.split("/").filter(Boolean)) {
    if (!existsSync(dir) || !readdirSync(dir).includes(part)) return false;
    dir = join(dir, part);
  }
  return true;
}

export function verifyFolder(root, base) {
  const bad = [];
  if (!existsSync(join(root, "index.html"))) return { count: 0, bad: ["thiếu index.html, hãy build trước"] };
  if (!existsSync(join(root, ".nojekyll"))) bad.push("thiếu .nojekyll, GitHub Pages sẽ bỏ qua thư mục _next");
  const seen = new Set(), queue = ["index.html"];
  while (queue.length) {
    const file = queue.pop(), text = readFileSync(join(root, file), "utf8"), dir = `${base}/${file}`.replace(/[^/]*$/, "");
    for (const raw of refs(text, base, file.endsWith(".js"))) {
      const url = clean(raw.startsWith("/") ? raw : new URL(raw, `http://x${dir}`).pathname);
      if (seen.has(url)) continue;
      seen.add(url);
      if (base && url !== base && !url.startsWith(`${base}/`)) { bad.push(`${url}: thiếu tiền tố ${base} (trong ${file})`); continue; }
      const path = url.slice(base.length).replace(/^\//, "").replace(/\/$/, "/index.html");
      if (path === "") continue;
      if (!exact(root, path)) bad.push(`${url}: không có tệp này (trong ${file})`);
      else if (/\.(js|css|html)$/.test(path)) queue.push(path);
    }
  }
  return { count: seen.size, bad };
}

export async function verifySite(site) {
  const home = new URL(site.endsWith("/") ? site : `${site}/`), base = home.pathname.replace(/\/$/, "");
  const bad = [], seen = new Set();
  const get = async (u) => { try { const r = await fetch(u, { headers: { "cache-control": "no-cache" } }); return r.ok ? r : (bad.push(`${u}: mã ${r.status}`), null); } catch (e) { bad.push(`${u}: ${e.cause?.code ?? e.message}`); return null; } };
  const page = await get(home);
  if (!page) return { count: 0, bad };
  const html = await page.text();
  if (!html.includes('id="he-sinh-thai"')) return { count: 0, bad: [`${home}: đang phục vụ một trang khác`] };
  let queue = [[home.href, html]];
  while (queue.length) {
    const next = [];
    await Promise.all(queue.flatMap(([from, text]) => refs(text, base, from.endsWith(".js")).map(async (raw) => {
      const u = new URL(raw, from); u.hash = "";
      if (u.origin !== home.origin || seen.has(u.href)) return;
      seen.add(u.href);
      const r = await get(u); if (!r) return;
      if (/\.(js|css)$|\/$/.test(u.pathname)) next.push([u.href, await r.text()]); else await r.arrayBuffer();
    })));
    queue = next;
  }
  return { count: seen.size, bad };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [, , target = "out", base = ""] = process.argv;
  const { count, bad } = /^https?:/.test(target) ? await verifySite(target) : verifyFolder(target, base.replace(/\/$/, ""));
  for (const b of bad) console.error(`  ${b}`);
  console.log(bad.length ? `Có ${bad.length} lỗi trong ${count} tệp.` : `Đủ và đúng ${count} tệp.`);
  process.exit(bad.length ? 1 : 0);
}
