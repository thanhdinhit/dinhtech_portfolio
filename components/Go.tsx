"use client";

import { jump, send, type Topic } from "@/lib/link";

/** Liên kết sang phần khác, đồng thời đặt phần đó vào đúng lĩnh vực. `away`: đang ở trang khác trang chủ. */
export default function Go({ to, topic, value, away, className = "go", children }: { to: string; topic: Topic; value: string; away?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <a className={className} href={away ? jump(topic, value, to) : to} onClick={away ? undefined : () => send(topic, value)}>
      {children}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
    </a>
  );
}
