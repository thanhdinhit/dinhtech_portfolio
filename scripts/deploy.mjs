// Được deploy.bat gọi. Đưa trang lên GitHub Pages: https://<tài khoản>.github.io/<tên repo>/
//   deploy.bat                     build thử, kiểm tra, đẩy mã lên GitHub rồi chờ trang lên
//   deploy.bat ten/repo            như trên, chỉ định repo ngay (dùng cho lần đầu)
//   deploy.bat test                chỉ build thử và kiểm tra, không đẩy gì lên mạng
//   deploy.bat check               kiểm tra trang đang chạy trên github.io
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { report } from "./data.mjs";
import { verifyFolder, verifySite } from "./verify.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const args = process.argv.slice(2), noWait = args.includes("--no-wait");
const word = args.find((a) => !a.startsWith("--")) ?? "";
const mode = ["test", "check"].includes(word) ? word : "push";

const say = (t) => console.log(`\n> ${t}`);
const stop = (t) => { console.error(`\nDừng lại: ${t}`); process.exit(1); };
const run = (cmd, a, opt = {}) => spawnSync(cmd, a, { encoding: "utf8", ...opt });
const git = (...a) => run("git", a);
const out = (r) => (r.stdout ?? "").trim();
const has = (cmd) => run(cmd, ["--version"]).status === 0;

const rl = createInterface({ input: process.stdin, output: process.stdout });
const lines = rl[Symbol.asyncIterator]();
const ask = async (t) => { process.stdout.write(t); const { value, done } = await lines.next(); return done ? "" : value.trim(); };

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 20 || (major === 20 && minor < 9)) stop(`cần Node.js 20.9 trở lên, máy đang có ${process.versions.node}. Tải tại https://nodejs.org`);
if (mode !== "test" && !has("git")) stop("chưa có Git. Tải tại https://git-scm.com rồi chạy lại.");

/** Nhận ten/repo, https://github.com/ten/repo(.git), git@github.com:ten/repo.git hoặc https://ten.github.io/repo */
function parse(text) {
  const t = text.trim().replace(/\/+$/, "").replace(/\.git$/, "");
  const site = t.match(/^(?:https?:\/\/)?([\w-]+)\.github\.io(?:\/([\w.-]+))?$/i);
  if (site) return { owner: site[1], repo: site[2] ?? `${site[1]}.github.io` };
  const m = t.match(/^(?:(?:https?:\/\/)?(?:[^@/\s]+@)?github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)?([\w-]+)\/([\w.-]+)$/i);
  return m && { owner: m[1], repo: m[2] };
}
const baseOf = (r) => (r.repo.toLowerCase() === `${r.owner}.github.io`.toLowerCase() ? "" : `/${r.repo}`);
const siteOf = (r) => `https://${r.owner.toLowerCase()}.github.io${baseOf(r)}/`;

// ---------- repo nào ----------
const inRepo = existsSync(join(root, ".git"));
const remote = inRepo ? out(git("config", "--get", "remote.origin.url")) : "";
let repo = mode === "push" && word ? parse(word) : remote ? parse(remote) : null;
if (mode === "push" && word && !repo) stop(`không hiểu "${word}". Viết dạng tai-khoan/ten-repo.`);
if (mode === "push" && word && remote) { const old = parse(remote); if (!old || old.owner.toLowerCase() !== repo.owner.toLowerCase() || old.repo.toLowerCase() !== repo.repo.toLowerCase()) stop(`thư mục này đang gắn với ${remote}. Muốn đổi sang ${repo.owner}/${repo.repo} thì chạy: git remote set-url origin https://github.com/${repo.owner}/${repo.repo}.git`); }
if (!repo && mode === "test") repo = { owner: "ten-cua-ban", repo: "portfolio" };
while (!repo) {
  const typed = await ask("\nRepo GitHub (dạng tai-khoan/ten-repo): ");
  if (!typed) stop("chưa có tên repo.");
  repo = parse(typed);
  if (!repo) console.log("  Chưa đúng dạng. Ví dụ: dinhtech/portfolio");
}
const site = siteOf(repo), web = `https://github.com/${repo.owner}/${repo.repo}`;

if (mode === "check") {
  say(`Kiểm tra ${site}`);
  const { count, bad } = await verifySite(site);
  if (bad.length) { bad.slice(0, 12).forEach((b) => console.error(`  ${b}`)); stop(`trang chưa đúng. Xem ${web}/actions`); }
  console.log(`  Trang chạy đủ ${count} tệp: mã, kiểu chữ, hình và cảnh 3D.`);
  process.exit(0);
}

// ---------- build thử với đúng đường dẫn của github.io ----------
const done = join(root, "node_modules", ".package-lock.json");
if (!existsSync(done) || statSync(done).mtimeMs < statSync(join(root, "package-lock.json")).mtimeMs - 2000) {
  say("Cài các gói cần thiết");
  if (run("npm ci --no-audit --no-fund", [], { shell: true, stdio: "inherit" }).status !== 0) stop("cài gói không thành công. Kiểm tra mạng rồi chạy lại.");
}
say("Kiểm tra dữ liệu trong thư mục data");
if (!report()) stop("sửa các lỗi trên rồi chạy lại, chưa đẩy gì lên GitHub. Có thể sửa bằng content.bat.");
say(`Build thử cho ${site}`);
const env = { ...process.env, NEXT_PUBLIC_BASE_PATH: baseOf(repo), NEXT_PUBLIC_SITE_URL: new URL(site).origin };
if (run(process.execPath, [join("node_modules", "next", "dist", "bin", "next"), "build"], { stdio: "inherit", env }).status !== 0) stop("build không thành công, chưa đẩy gì lên GitHub.");
const { count, bad } = verifyFolder("out", baseOf(repo));
if (bad.length) { bad.slice(0, 12).forEach((b) => console.error(`  ${b}`)); stop("bản build còn thiếu tệp, chưa đẩy gì lên GitHub."); }
console.log(`  Đủ ${count} tệp, đúng đường dẫn ${baseOf(repo) || "/"}`);
if (mode === "test") process.exit(0);

// ---------- ghi nhận thay đổi ----------
if (!inRepo) { say("Tạo kho Git cho thư mục này"); if (git("init", "-b", "main").status !== 0) stop("không tạo được kho Git."); }
if (!remote) git("remote", "add", "origin", `https://github.com/${repo.owner}/${repo.repo}.git`);
if (!out(git("config", "user.name"))) git("config", "user.name", repo.owner);
if (!out(git("log", "-1", "--format=%H"))) {
  // Email trong commit ai cũng xem được trên repo công khai, nên hỏi trước lần đầu
  const mail = out(git("config", "user.email")), hidden = `${repo.owner}@users.noreply.github.com`;
  const typed = await ask(`\nEmail ghi trong lịch sử Git, hiện công khai trên GitHub.\n  Enter để dùng địa chỉ ẩn ${hidden}${mail ? `\n  hoặc gõ "may" để dùng ${mail}` : ""}\n  hoặc nhập email khác: `);
  git("config", "user.email", typed === "may" && mail ? mail : typed.includes("@") ? typed : hidden);
}
const branch = out(git("symbolic-ref", "--short", "HEAD"));
if (branch !== "main") stop(`đang ở nhánh "${branch}". Trang chỉ được đăng từ nhánh main, chuyển nhánh rồi chạy lại.`);
git("add", "-A");
if (git("diff", "--cached", "--quiet").status !== 0) {
  const c = git("commit", "-m", "Cập nhật portfolio DinhTech");
  if (c.status !== 0) stop(`không ghi nhận được thay đổi:\n${c.stdout}${c.stderr}`);
  say("Đã ghi nhận thay đổi"); console.log(out(git("show", "--stat", "--format=", "HEAD")).split("\n").pop());
} else say("Không có thay đổi mới");

// ---------- repo và Pages ----------
const gh = has("gh") && run("gh", ["auth", "status"]).status === 0;
const first = git("ls-remote", "--heads", "origin", "main");
const isNew = first.status !== 0 || !out(first);
if (first.status !== 0 && gh) {
  const yes = await ask(`\nChưa thấy repo ${repo.owner}/${repo.repo}. Tạo repo công khai này? (c/k): `);
  if (!/^[cyCY]/.test(yes)) stop("chưa tạo repo.");
  if (run("gh", ["repo", "create", `${repo.owner}/${repo.repo}`, "--public"], { stdio: "inherit" }).status !== 0) stop("không tạo được repo.");
} else if (first.status !== 0) {
  console.log(`\nChưa mở được repo ${repo.owner}/${repo.repo}. Nếu chưa có, tạo tại https://github.com/new`);
  console.log(`  Tên repo: ${repo.repo}\n  Chọn Public (tài khoản miễn phí chỉ có Pages với repo công khai)\n  Không tích "Add a README file"`);
  await ask("Xong thì nhấn Enter: ");
}
const pagesByHand = async () => { console.log(`\nMở ${web}/settings/pages\n  Mục "Build and deployment", phần Source: chọn GitHub Actions`); await ask("Xong thì nhấn Enter: "); };
const enablePages = () => gh && (run("gh", ["api", "-X", "POST", `repos/${repo.owner}/${repo.repo}/pages`, "-f", "build_type=workflow"]).status === 0 || run("gh", ["api", "-X", "PUT", `repos/${repo.owner}/${repo.repo}/pages`, "-f", "build_type=workflow"]).status === 0);
// Bật Pages trước khi đẩy mã để lần chạy đầu tiên của GitHub Actions thành công luôn
if (isNew && !enablePages() && !noWait) await pagesByHand();

say(`Đẩy mã lên ${web}`);
const push = run("git", ["push", "-u", "origin", "main"], { stdio: ["inherit", "inherit", "pipe"] });
if (push.status !== 0) {
  console.error(push.stderr);
  if (/non-fast-forward|fetch first|rejected/.test(push.stderr)) stop("trên GitHub có thay đổi mà máy này chưa có. Chạy: git pull --rebase origin main, rồi chạy lại deploy.bat. Script không ghi đè lịch sử trên GitHub.");
  stop("không đẩy được mã. Kiểm tra tên repo và đăng nhập GitHub trên máy này.");
}
console.log("  Xong. GitHub đang build và đăng trang.");
if (noWait) process.exit(0);

// ---------- chờ trang lên và kiểm tra ----------
const live = async (minutes) => {
  for (const end = Date.now() + minutes * 60000; Date.now() < end; ) {
    await new Promise((r) => setTimeout(r, 10000));
    process.stdout.write(".");
    const r = await verifySite(site);
    if (!r.bad.length) return r.count;
  }
  return 0;
};
say(`Chờ ${site}`);
let n = await live(isNew ? 4 : 2);
if (!n && isNew) {
  console.log(`\nTrang chưa lên. Thường là do Pages chưa được bật cho repo.`);
  await pagesByHand();
  git("commit", "--allow-empty", "-m", "Chạy lại GitHub Pages");
  if (git("push", "origin", "main").status !== 0) stop(`không đẩy được mã. Vào ${web}/actions và bấm Re-run.`);
  n = await live(5);
}
if (!n) stop(`trang chưa sẵn sàng. Xem tiến trình tại ${web}/actions, sau đó chạy: deploy.bat check`);
console.log(`\n\nTrang đã chạy: ${site}\n  Kiểm tra đủ ${n} tệp: mã, kiểu chữ, hình và cảnh 3D.`);
if (!isNew) console.log("  Nếu vẫn thấy bản cũ, chờ thêm khoảng một phút rồi tải lại trang.");
process.exit(0);
