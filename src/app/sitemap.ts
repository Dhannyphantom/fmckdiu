import type { MetadataRoute } from "next";
import { listPublished } from "@/lib/content";
import { SITE } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE;
  const pubs = await listPublished();
  const fixed = ["", "/about", "/publications", "/drug-alerts", "/infographics", "/community", "/faq", "/contact", "/ask-the-diu", "/team", "/resources", "/privacy", "/terms", "/disclaimer"].map((p) => ({ url: base + p }));
  return [...fixed, ...pubs.map((p) => ({ url: `${base}${p.type === "bulletin" ? "/drug-alerts" : p.type === "infographic" ? "/infographics" : "/publications"}/${p.slug}`, lastModified: p.updatedAt }))];
}
