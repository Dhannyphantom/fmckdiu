import type { Metadata } from "next";
import { listPublished, cardOf } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { PubExplorer } from "@/components/ui/PubExplorer";
import type { Pub } from "@/components/ui/PubCards";

export const metadata: Metadata = { title: "Learn at a glance", description: "Accessible visual summaries, each with a text description." };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const sp = await searchParams;
  const lock = "infographic";
  const all = (await listPublished()).map(cardOf) as unknown as Pub[];
  const items = lock ? all.filter((p) => p.type === lock) : all;
  return (
    <>
      <PageHero eyebrow="Infographics" title="Learn at a glance" lead="Accessible visual summaries, each with a text description." />
      <PubExplorer key={sp.type ?? "x"} items={items} lockType={lock || undefined} initialType={sp.type} />
    </>
  );
}
