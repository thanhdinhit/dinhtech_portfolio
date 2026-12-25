import { COURSES } from "@/lib/content";
import Go from "./Go";

const HUES = ["#ff8a5c", "#5b9dff", "#ffc766", "#2fe3ff", "#9be86a", "#c08bff"];
/** Hình nét, khung 200x200, cùng thứ tự với COURSES */
const ART = [
  <><rect x="44" y="64" width="112" height="84" rx="16" /><path d="M100 64V36M34 92v30M166 92v30M70 172h60M84 148v24M116 148v24" /><circle cx="100" cy="28" r="8" /><circle cx="78" cy="98" r="9" /><circle cx="122" cy="98" r="9" /><path d="M80 126h40" /></>,
  <><rect x="54" y="54" width="92" height="92" rx="8" /><rect x="80" y="80" width="40" height="40" rx="4" /><path d="M74 54V24M100 54V24M126 54V24M74 176v-30M100 176v-30M126 176v-30M24 74h30M24 100h30M24 126h30M146 74h30M146 100h30M146 126h30" /></>,
  <><path d="M20 40h50l30 30v40l30 30h50M20 70h36l24 24v46l24 24h76M20 100h22l18 18v52M180 40h-46l-14 14" /><circle cx="180" cy="140" r="9" /><circle cx="180" cy="164" r="9" /><circle cx="60" cy="178" r="9" /><circle cx="112" cy="60" r="9" /></>,
  <><circle cx="100" cy="112" r="12" /><path d="M100 124v56M70 142a42 42 0 010-60M130 142a42 42 0 000-60M46 164a76 76 0 010-104M154 164a76 76 0 000-104M74 180h52" /></>,
  <><rect x="24" y="36" width="152" height="128" rx="8" /><path d="M24 70h152M72 70v94M24 102h48M24 134h48M92 146v-24M118 146V98M144 146v-38" /></>,
  <><path d="M100 24l16 52 52 16-52 16-16 52-16-52-52-16 52-16ZM160 130l7 21 21 7-21 7-7 21-7-21-21-7 21-7ZM40 132l5 15 15 5-15 5-5 15-5-15-15-5 15-5Z" /></>,
];

export default function Courses() {
  return (
    <div className="grid3">
      {COURSES.map((c, i) => (
        <article key={c.name} className="card tile" style={{ "--c": HUES[i % HUES.length] } as React.CSSProperties}>
          <svg className="art" viewBox="0 0 200 200" aria-hidden="true">{ART[i % ART.length]}</svg>
          <h3>{c.name}</h3>
          <p>{c.who}</p>
          <ul>{c.topics.map((t) => <li key={t}>{t}</li>)}</ul>
        </article>
      ))}
      <p className="after wide"><Go to="#lien-he" topic="can" value="dao-tao">Đăng ký tư vấn khoá học</Go></p>
    </div>
  );
}
