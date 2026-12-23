import type { MetadataRoute } from "next";
import { listPublished } from "@/lib/content";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [pubs, drugs] = await Promise.all([listPublished(), db.find("drugs")]);
  const fixed = ["", "/about", "/drug-information", "/publications", "/drug-alerts", "/infographics", "/community", "/faq", "/contact", "/ask-the-diu", "/team", "/resources"].map((p) => ({ url: base + p }));
  return [...fixed, ...pubs.map((p) => ({ url: `${base}${p.type === "bulletin" ? "/drug-alerts" : p.type === "infographic" ? "/infographics" : "/publications"}/${p.slug}`, lastModified: p.updatedAt })), ...drugs.map((d) => ({ url: `${base}/drug-information/${d.slug}` }))];
}
