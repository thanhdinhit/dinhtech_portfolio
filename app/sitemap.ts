import type { MetadataRoute } from "next";
import { ARTICLES, articlePath, detailed, projectPath, PROJECTS } from "@/lib/content";
import { BASE, SITE } from "@/lib/paths";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = ARTICLES.filter((a) => !a.links?.length), real = PROJECTS.filter((p) => !p.sample), at = (path: string) => `${SITE}${BASE}${path}`;
  return [
    { url: at("/") },
    ...(real.length ? [{ url: at("/du-an/") }] : []), ...real.filter(detailed).map((p) => ({ url: at(projectPath(p)) })),
    ...(posts.length ? [{ url: at("/bai-viet/") }] : []), ...posts.map((a) => ({ url: at(articlePath(a)), lastModified: a.date })),
  ];
}
