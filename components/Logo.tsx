import { BASE } from "@/lib/paths";
import logos from "./logos.json";

const NAMES = logos.names as Record<string, string>, HEX = logos.hex as Record<string, string>;
/** Chữ viết tắt cho công nghệ không có logo: [chữ, màu nền] */
const SHORT: Record<string, [string, string]> = {
  "C#": ["C#", "#6a3fbf"], SQL: ["SQL", "#2c6fb3"], "Structured Text": ["ST", "#1b8a7a"], Ladder: ["LD", "#1b8a7a"], VBA: ["VB", "#1d7a45"], PowerShell: [">_", "#2a62b8"], Excel: ["X", "#107c41"], Word: ["W", "#2b5cd9"], PowerPoint: ["P", "#c43e1c"],
  "Power BI": ["BI", "#b38600"], "Power Query": ["PQ", "#107c41"], "Power Automate": ["PA", "#1f5fd0"], "Office Scripts": ["OS", "#107c41"], "RS-485": ["485", "#46558f"], "Biến tần": ["VF", "#46558f"], "In 3D": ["3D", "#c25a1a"],
};
const short = (n: string): [string, string] => SHORT[n] ?? [n.length < 4 ? n : (n.replace(/[^A-Z0-9]/g, "").slice(0, n.includes(" ") ? 2 : 3) || n.slice(0, 2)), "#46558f"];

/** Nền sáng thì nét tối, nền tối thì nét trắng. */
const ink = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.299 + g * 0.587 + b * 0.114 > 160 ? "#0b1230" : "#fff"; };

export const Glyph = ({ id }: { id: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><use href={`${BASE}/tech.svg#${id}`} /></svg>;

/** Ô vuông màu của hãng, có logo hoặc chữ viết tắt. */
export default function Logo({ name }: { name: string }) {
  const id = NAMES[name], [text, back] = id ? ["", HEX[id]] : short(name);
  return <i className="logo-box" aria-hidden="true" style={{ background: back, color: ink(back) }}>{id ? <Glyph id={id} /> : text}</i>;
}
