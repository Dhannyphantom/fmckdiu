import type { Metadata } from "next";
import { listPublished, cardOf } from "@/lib/content";
import { PubShelf } from "@/components/ui/PubShelf";
import type { Pub } from "@/components/ui/PubCards";

export const metadata: Metadata = { title: "Evidence written for impact", description: "Articles, newsletters, videos and downloads from the DIU. Each shows author, reviewer and last-reviewed date." };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const sp = await searchParams;
  const items = (await listPublished()).map(cardOf) as unknown as Pub[];
  return <PubShelf key={sp.type ?? "x"} items={items} initialType={sp.type} />;
}
