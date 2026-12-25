// Lấy logo cho các công nghệ trong data/stack.json, ghi vào public/tech.svg và components/logos.json.
//   content.bat logos
// Logo lấy từ bộ Simple Icons (giấy phép CC0, nhãn hiệu thuộc về từng hãng). Tên nào không có logo thì trang tự hiện chữ viết tắt.
import { join } from "node:path";
import { read, root, save } from "./data.mjs";

const CDN = "https://cdn.jsdelivr.net/npm/simple-icons@16.40.0";
/** Tên trên trang khác tên trong bộ logo. Thêm dòng mới ở đây khi cần. */
const SAME = {
  ESP32: "espressif", "ESP32-S3": "espressif", ESP8266: "espressif", "ESP-IDF": "espressif", STM32: "stmicroelectronics", "STM32 HAL": "stmicroelectronics", "Arduino AVR": "arduino", RP2040: "raspberrypi", nRF52: "nordicsemiconductor", Jetson: "nvidia", TensorRT: "nvidia",
  "Fusion 360": "autodesk", BLE: "bluetooth", "Siemens S7": "siemens", "TIA Portal": "siemens", WinCC: "siemens", "Mitsubishi FX": "mitsubishi", "GX Works": "mitsubishi", Java: "openjdk", Bash: "gnubash", "ASP.NET Core": "dotnet", WPF: "dotnet", "React Native": "react", "Qt / PySide": "qt",
  TimescaleDB: "timescale", pgvector: "postgresql", "Claude API": "claude", MCP: "modelcontextprotocol", "TensorFlow Lite Micro": "tensorflow", SAM: "meta", "ONNX Runtime": "onnx", PaddleOCR: "paddlepaddle", Pillow: "python", PyInstaller: "python", openpyxl: "python", "python-docx": "python", "python-pptx": "python", librosa: "python",
  "Google Workspace": "google", "ROS 2": "ros", "C#": "", C: "c", Make: "make",
};
/** Mạng xã hội ở cuối trang; LinkedIn không có trong bộ này nên được vẽ sẵn trong components/Social.tsx. */
const SOCIAL = ["facebook", "tiktok", "youtube", "gmail", "github", "zalo"];

const get = async (path, as) => { const r = await fetch(`${CDN}/${path}`, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${path}: mã ${r.status}`); return r[as](); };
const plain = (t) => t.toLowerCase().replace(/\+/g, "plus").replace(/\./g, "dot").replace(/&/g, "and").normalize("NFD").replace(/[^a-z0-9]/g, "");

export async function logos() {
  const list = await get("data/simple-icons.json", "json"), known = new Map(list.map((i) => [i.slug ?? plain(i.title), i.hex]));
  const names = [...new Set(read("stack").flatMap((l) => l.groups.flatMap((g) => g.items)))], found = {}, none = [];
  for (const n of names) { const id = SAME[n] ?? plain(n); if (id && known.has(id)) found[n] = id; else none.push(n); }
  const ids = [...new Set([...Object.values(found), ...SOCIAL.filter((s) => known.has(s))])].sort(), shapes = [];
  for (let i = 0; i < ids.length; i += 12) shapes.push(...await Promise.all(ids.slice(i, i + 12).map(async (id) => `<symbol id="${id}" viewBox="0 0 24 24"><path d="${(await get(`icons/${id}.svg`, "text")).match(/ d="([^"]+)"/)[1]}"/></symbol>`)));
  save(join(root, "public", "tech.svg"), `<svg xmlns="http://www.w3.org/2000/svg">\n${shapes.join("\n")}\n</svg>\n`);
  save(join(root, "components", "logos.json"), `${JSON.stringify({ names: found, hex: Object.fromEntries(ids.map((id) => [id, `#${known.get(id).toLowerCase()}`])) }, null, 1)}\n`);
  return { count: Object.keys(found).length, none };
}
