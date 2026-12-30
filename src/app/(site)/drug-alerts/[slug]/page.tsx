import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PubDetail } from "@/components/ui/PubDetail";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await db.findOne("publications", { slug: (await params).slug, status: "published" });
  if (!p) return {};
  const meta = pageMeta(`/drug-alerts/${p.slug}`, p.title, p.seoDescription || p.summary);
  const img = typeof p.image === "string" && p.image ? p.image : "/og-image.png";
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", images: [img] }, twitter: { ...meta.twitter, images: [img] } };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <PubDetail slug={(await params).slug} back={["Safety bulletins", "/drug-alerts"]} />;
}
