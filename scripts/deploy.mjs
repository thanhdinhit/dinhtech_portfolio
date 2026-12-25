// Được deploy.bat gọi. Đưa trang lên GitHub Pages: https://<tài khoản>.github.io/<tên repo>/
//   deploy.bat                     build thử, kiểm tra, đẩy mã lên GitHub rồi chờ trang lên
//   deploy.bat ten/repo            như trên, chỉ định repo ngay (dùng cho lần đầu)
//   deploy.bat test                chỉ build thử và kiểm tra, không đẩy gì lên mạng
//   deploy.bat check               kiểm tra trang đang chạy trên github.io
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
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

// ---------- hỏi GitHub về lần build ----------
const FLOW = ".github/workflows/deploy.yml";
const gh = mode !== "test" && has("gh") && run("gh", ["auth", "status"]).status === 0;
/** Trả về null khi không hỏi được: repo riêng tư mà chưa đăng nhập gh, hết lượt hỏi, hoặc mất mạng. */
async function api(path) {
  const url = `https://api.github.com/repos/${repo.owner}/${repo.repo}/${path}`;
  try {
    if (gh) { const r = run("gh", ["api", url.slice("https://api.github.com/".length)]); return r.status === 0 ? JSON.parse(r.stdout) : null; }
    const r = await fetch(url, { headers: { accept: "application/vnd.github+json" } });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
/** Lần chạy workflow đăng trang của một commit. false: chưa có, null: không hỏi được. */
const runOf = async (sha) => { const r = await api(`actions/runs?head_sha=${sha}`); return r && (r.workflow_runs.find((x) => x.path.startsWith(FLOW)) ?? false); };
/** Bước bị lỗi và lời giải thích của GitHub. */
async function reason(r) {
  const job = (await api(`actions/runs/${r.id}/jobs`))?.jobs.find((j) => j.conclusion === "failure");
  const notes = job ? (await api(`check-runs/${job.id}/annotations`)) ?? [] : [];
  return { step: job?.steps?.find((s) => s.conclusion === "failure")?.name ?? "", why: notes.filter((n) => n.annotation_level === "failure").map((n) => n.message).join("\n  "), url: r.html_url };
}
const explain = ({ step, why, url }) => (/billing|payment|spending limit/i.test(why)
  ? `GitHub đang khoá Actions của tài khoản này vì vấn đề thanh toán, nên trang không được build.
  GitHub báo: ${why}
  1. Mở https://github.com/settings/billing , xem thông báo rồi cập nhật hoặc gỡ phương thức thanh toán bị lỗi
  2. Không thấy khoản nào cần xử lý thì gửi yêu cầu tại https://support.github.com/contact
  3. Mở khoá xong, chạy lại deploy.bat. Mã đã ở trên GitHub, không mất gì`
  : `GitHub build không thành công${step ? ` ở bước "${step}"` : ""}.${why ? `\n  ${why}` : ""}\n  Xem chi tiết: ${url}`);

if (mode === "check") {
  say(`Kiểm tra ${site}`);
  const { count, bad } = await verifySite(site);
  if (bad.length) { bad.slice(0, 12).forEach((b) => console.error(`  ${b}`)); 
    const last = (await api("actions/runs?branch=main&per_page=1"))?.workflow_runs[0];
    stop(last?.conclusion === "failure" ? explain(await reason(last)) : `trang chưa đúng. Xem ${web}/actions`);
  }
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
// Thư mục .github dễ bị sót khi chép dự án sang máy khác. Thiếu nó thì GitHub không build gì cả
const flow = join(root, FLOW), flowDir = dirname(flow), lf = (f) => readFileSync(f, "utf8").replaceAll("\r\n", "\n"), source = join(root, "scripts", "workflow.yml");
if (!existsSync(flow) || lf(flow) !== lf(source)) { mkdirSync(flowDir, { recursive: true }); writeFileSync(flow, lf(source)); console.log(`  Đã tạo lại ${FLOW} từ scripts/workflow.yml`); }
const branch = out(git("symbolic-ref", "--short", "HEAD"));
if (branch !== "main") stop(`đang ở nhánh "${branch}". Trang chỉ được đăng từ nhánh main, chuyển nhánh rồi chạy lại.`);
git("add", "-A");
if (git("diff", "--cached", "--quiet").status !== 0) {
  const c = git("commit", "-m", "Cập nhật portfolio DinhTech");
  if (c.status !== 0) stop(`không ghi nhận được thay đổi:\n${c.stdout}${c.stderr}`);
  say("Đã ghi nhận thay đổi"); console.log(out(git("show", "--stat", "--format=", "HEAD")).split("\n").pop());
} else say("Không có thay đổi mới");

// ---------- repo và Pages ----------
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

// ---------- ghép thay đổi có sẵn trên GitHub, ví dụ tệp vừa tạo trên trang web của GitHub ----------
const head = () => out(git("rev-parse", "HEAD"));
if (!isNew && git("fetch", "-q", "origin", "main").status === 0) {
  const news = out(git("log", "--format=  - %s", "HEAD..origin/main"));
  if (news) {
    say("Trên GitHub có thay đổi mà máy này chưa có"); console.log(news);
    if (!/^[cyCY]/.test(await ask("Lấy về và ghép với bản trên máy? (c/k): "))) stop("chưa đẩy gì lên GitHub.");
    if (git("rebase", "origin/main").status !== 0) { git("rebase", "--abort"); stop("hai bên cùng sửa một chỗ nên không tự ghép được, bản trên máy vẫn nguyên. Chạy: git pull --rebase origin main, sửa các chỗ trùng rồi chạy lại deploy.bat."); }
    console.log("  Đã ghép xong.");
  }
}
// Hai workflow cùng đăng lên Pages thì cái chạy sau đè cái chạy trước
for (const f of readdirSync(flowDir).filter((n) => /\.ya?ml$/.test(n) && n !== "deploy.yml" && lf(join(flowDir, n)).includes("actions/deploy-pages"))) {
  console.log(`\n.github/workflows/${f} cũng đăng lên Pages và sẽ đè lên trang của bạn.`);
  if (!/^[cyCY]/.test(await ask("Xoá tệp này? (c/k): "))) stop("chưa đẩy gì lên GitHub. Chỉ giữ một workflow đăng trang rồi chạy lại.");
  git("rm", "-q", "-f", `.github/workflows/${f}`); git("commit", "-m", `Bỏ workflow ${f}`);
}

const again = () => git("commit", "--allow-empty", "-m", "Chạy lại GitHub Pages");
const send = () => {
  const push = run("git", ["push", "-u", "origin", "main"], { stdio: ["inherit", "inherit", "pipe"] });
  if (push.status === 0) return;
  console.error(push.stderr);
  if (/`workflow` scope/.test(push.stderr)) stop("tài khoản đăng nhập trên máy chưa có quyền sửa workflow. Có GitHub CLI thì chạy: gh auth refresh -h github.com -s workflow. Không có thì mở Credential Manager của Windows, xoá mục git:https://github.com, chạy lại deploy.bat và đăng nhập bằng trình duyệt.");
  if (/non-fast-forward|fetch first|rejected/.test(push.stderr)) stop("trên GitHub vừa có thay đổi mới. Chạy lại deploy.bat để lấy về. Script không ghi đè lịch sử trên GitHub.");
  stop("không đẩy được mã. Kiểm tra tên repo và đăng nhập GitHub trên máy này.");
};

say(`Đẩy mã lên ${web}`);
// Mã không đổi mà lần build trước hỏng: cần một commit mới thì GitHub mới build lại
if (!isNew && head() === out(git("rev-parse", "origin/main"))) { const old = await runOf(head()); if (old === false || (old?.status === "completed" && old.conclusion !== "success")) again(); }
send();
console.log("  Xong.");
if (noWait) process.exit(0);

// ---------- chờ GitHub build, rồi kiểm tra trang ----------
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
/** null: không theo dõi được, "": build xong, còn lại là lỗi. */
async function watch(sha) {
  for (let start = Date.now(), miss = 0; ; await sleep(20)) {
    const r = await runOf(sha), waited = (Date.now() - start) / 1000;
    if (r?.status === "completed") return r.conclusion === "success" ? "" : reason(r);
    if (r === null && ++miss > 2) return null;
    if (r === false && waited > 90) return { step: "", why: `GitHub không chạy workflow nào. Mở ${web}/settings/actions, chọn "Allow all actions and reusable workflows", rồi chạy lại deploy.bat.`, url: `${web}/actions` };
    if (waited > 900) return null;
    process.stdout.write(".");
  }
}
say("Chờ GitHub build và đăng trang (thường 2 đến 4 phút)");
let result = await watch(head());
if (result && /configure-pages|deploy-pages/.test(result.step)) {
  console.log("\nPages chưa được bật đúng cho repo.");
  if (!enablePages()) await pagesByHand();
  again(); send();
  result = await watch(head());
}
if (result) stop(explain(result));

say(`Kiểm tra ${site}`);
let n = 0;
for (const end = Date.now() + (result === null ? 6 : 3) * 60000; !n && Date.now() < end; ) {
  const r = await verifySite(site);
  if (!r.bad.length) n = r.count; else { process.stdout.write("."); await sleep(10); }
}
if (!n) stop(`trang chưa sẵn sàng. Kiểm tra Pages đang chọn nguồn GitHub Actions tại ${web}/settings/pages, xem tiến trình tại ${web}/actions, sau đó chạy: deploy.bat check`);
console.log(`\n\nTrang đã chạy: ${site}\n  Kiểm tra đủ ${n} tệp: mã, kiểu chữ, hình và cảnh 3D.`);
console.log("  Nếu vẫn thấy bản cũ, chờ thêm khoảng một phút rồi tải lại trang.");
process.exit(0);
