import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PubDetail } from "@/components/ui/PubDetail";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await db.findOne("publications", { slug: (await params).slug, status: "published" });
  return p ? { title: p.title, description: p.seoDescription || p.summary, alternates: { canonical: `/drug-alerts/${p.slug}` } } : {};
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <PubDetail slug={(await params).slug} back={["Safety bulletins", "/drug-alerts"]} />;
}
