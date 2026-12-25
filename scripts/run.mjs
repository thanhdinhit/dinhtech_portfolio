// Được run.bat gọi. Làm lần lượt: setup (cài gói), config (thông tin liên hệ), run (chạy và mở trình duyệt).
//   run.bat           cả ba bước
//   run.bat config    chỉ nhập lại thông tin liên hệ
//   run.bat setup     chỉ cài gói
//   run.bat build     xuất trang tĩnh ra out/ rồi mở xem thử
import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { join } from "node:path";
import { isSampleUrl, read, report, write } from "./data.mjs";
import { freePort, install, next, open, say, stop } from "./shared.mjs";

const step = process.argv[2] ?? "all";
if (!["all", "config", "setup", "build"].includes(step)) stop(`không có lệnh "${step}". Dùng: run.bat [config | setup | build]`);

async function config() {
  const now = read("contact");
  if (step !== "config" && !now.isSample) return;
  if (!process.stdin.isTTY && step !== "config") return;
  say("Thông tin liên hệ hiện trên trang (Enter để giữ nguyên)");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (label, value) => {
    process.stdout.write(`  ${label} [${value || "trống"}]: `);
    const { value: typed, done } = await lines.next();
    return done ? "" : typed.trim();
  };
  let email = await ask("Email", now.email);
  while (email && !/^\S+@\S+\.\S+$/.test(email)) { console.log("  Email chưa đúng dạng ten@mien.com"); email = await ask("Email", now.email); }
  const phone = await ask("Điện thoại", now.phone);
  // link mẫu thì không gợi ý giữ lại, mà lấy luôn số điện thoại
  const oldZalo = isSampleUrl(now.zalo) ? "" : now.zalo;
  const zalo = await ask("Zalo (số điện thoại, hoặc link Zalo OA)", oldZalo || phone);
  let github = await ask("GitHub (tên tài khoản hoặc link)", now.github);
  if (github && !/^https?:\/\//.test(github)) github = `https://github.com/${github.replace(/^(github\.com\/|@)/, "")}`;
  rl.close();

  const saved = { ...now, email: email || now.email, phone: phone || now.phone, zalo: zalo || oldZalo || phone || now.zalo, github: github || now.github };
  // Chỉ gỡ dòng "thông tin mẫu" khi cả email lẫn điện thoại đều đã được thay
  if (now.isSample) saved.isSample = !(email && phone);
  write("contact", saved);
  console.log(saved.isSample ? "  Đã lưu. Còn thiếu email hoặc điện thoại nên trang vẫn ghi là thông tin mẫu." : "  Đã lưu vào data/contact.json. Mạng xã hội, khu vực: sửa bằng content.bat");
}

async function serve(cmd, args, port) {
  const url = `http://localhost:${port}/`;
  const child = spawn(cmd, args, { stdio: "inherit", shell: cmd === "npx" });
  child.on("exit", (code) => process.exit(code ?? 0));
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (await fetch(url).then((r) => r.ok, () => false)) { say(`Trang đang chạy tại ${url}  (Ctrl+C để dừng)`); open(url); return; }
  }
  console.log("Trang khởi động lâu hơn bình thường, hãy tự mở " + url);
}

if (step === "config") await config();
else {
  install(step === "setup");
  if (step === "all") {
    await config();
    const port = await freePort(3000);
    say("Khởi động trang");
    await serve(process.execPath, [next, "dev", "-p", String(port)], port);
  }
  if (step === "build") {
    say("Kiểm tra dữ liệu");
    if (!report()) stop("sửa các lỗi trên rồi chạy lại. Có thể sửa bằng content.bat.");
    say("Xuất trang tĩnh");
    if (spawnSync(process.execPath, [next, "build"], { stdio: "inherit" }).status !== 0) stop("build không thành công.");
    const port = await freePort(4000);
    await serve("npx", ["--yes", "serve", "-l", String(port), "out"], port);
  }
}
