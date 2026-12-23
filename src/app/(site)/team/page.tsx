import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageHero } from "@/components/ui/PageHero";
import { Stagger, Item } from "@/components/motion/Reveal";
export const metadata: Metadata = { title: "Our team" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const team = await db.find("users", { team: true, status: "active" });
  return (<><PageHero eyebrow="People" title="Our team" lead="Names below are placeholders until the unit confirms its public team listing." />
    <div className="wrap pb-10 pt-6"><Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{team.map((m) => <Item key={m._id}><div className="card p-6"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal font-display text-2xl font-extrabold text-white">{m.name[0]}</span><b className="mt-4 block font-display text-lg font-extrabold">{m.name}</b><p className="text-sm text-ink-2">{m.title}</p></div></Item>)}</Stagger></div></>);
}
