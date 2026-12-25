import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Mona_Sans, Patrick_Hand } from "next/font/google";
import { TITLES } from "@/lib/content";
import { BASE, SITE } from "@/lib/paths";
import "./globals.css";

const head = Mona_Sans({ subsets: ["latin", "vietnamese"], axes: ["wdth"], variable: "--display", display: "swap" });
const hand = Patrick_Hand({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--hand", display: "swap", preload: false });
const body = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], variable: "--mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLES.title, template: "%s | DinhTech" },
  description: TITLES.description,
  openGraph: { title: TITLES.share, description: TITLES.description, locale: "vi_VN", type: "website", images: [`${BASE}/og.jpg`] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#07102b", colorScheme: "dark" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${head.variable} ${body.variable} ${mono.variable} ${hand.variable}`}>
      <body><a className="skip" href="#noi-dung">Tới nội dung chính</a>{children}</body>
    </html>
  );
}
