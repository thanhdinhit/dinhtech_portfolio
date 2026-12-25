// Phần dùng chung của run.mjs và content.mjs
import { spawn, spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { root } from "./data.mjs";

process.chdir(root);
export const say = (t) => console.log(`\n> ${t}`);
export const stop = (t) => { console.error(`\nLỗi: ${t}`); process.exit(1); };
export const next = join("node_modules", "next", "dist", "bin", "next");

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 20 || (major === 20 && minor < 9)) stop(`cần Node.js 20.9 trở lên, máy đang có ${process.versions.node}. Tải bản mới tại https://nodejs.org`);

/** Cài gói khi chưa có hoặc đã cũ hơn package-lock.json. */
export function install(force) {
  // node_modules/.package-lock.json do npm ghi sau mỗi lần cài
  const done = join(root, "node_modules", ".package-lock.json");
  if (!force && existsSync(done) && statSync(done).mtimeMs >= statSync(join(root, "package-lock.json")).mtimeMs - 2000) return;
  say("Cài các gói cần thiết");
  if (spawnSync("npm install --no-audit --no-fund", { shell: true, stdio: "inherit" }).status !== 0) stop("cài gói không thành công. Kiểm tra mạng rồi chạy lại.");
}

export async function freePort(from) {
  for (let p = from; p < from + 50; p++)
    if (await new Promise((r) => { const s = createServer(); s.once("error", () => r(false)); s.listen(p, () => s.close(() => r(true))); })) return p;
  stop("không tìm được cổng trống.");
}

export function open(url) {
  if (process.env.NO_OPEN) return;
  const [cmd, args] = process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}
