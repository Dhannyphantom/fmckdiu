import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageHero } from "@/components/ui/PageHero";
import { Accordion } from "@/components/ui/Accordion";
export const metadata: Metadata = { title: "FAQs" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const f = await db.find("faqs", { published: true });
  const topics = Array.from(new Set(f.map((x) => x.topic)));
  return (<><PageHero eyebrow="Help" title="Frequently asked questions" /><div className="wrap max-w-3xl space-y-10 pb-10 pt-6">{topics.map((t) => <section key={t}><h2 className="mb-3 font-display text-xl font-extrabold">{t}</h2><Accordion items={f.filter((x) => x.topic === t).map((x) => ({ id: x._id, q: x.question, a: x.answer }))} /></section>)}</div></>);
}
