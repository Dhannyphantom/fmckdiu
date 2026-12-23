import type { Metadata } from "next";
import { listPublished, cardOf } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { PubExplorer } from "@/components/ui/PubExplorer";
import type { Pub } from "@/components/ui/PubCards";

export const metadata: Metadata = { title: "Evidence written for impact", description: "Articles, newsletters, videos and downloads from the DIU. Each shows author, reviewer and last-reviewed date." };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const sp = await searchParams;
  const lock = "";
  const all = (await listPublished()).map(cardOf) as unknown as Pub[];
  const items = lock ? all.filter((p) => p.type === lock) : all;
  return (
    <>
      <PageHero eyebrow="Publications" title="Evidence written for impact" lead="Articles, newsletters, videos and downloads from the DIU. Each shows author, reviewer and last-reviewed date." />
      <PubExplorer key={sp.type ?? "x"} items={items} lockType={lock || undefined} initialType={sp.type} />
    </>
  );
}
