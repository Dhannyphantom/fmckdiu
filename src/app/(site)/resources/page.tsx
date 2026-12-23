import type { Metadata } from "next";
import { listPublished, cardOf } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { PubExplorer } from "@/components/ui/PubExplorer";
import type { Pub } from "@/components/ui/PubCards";
export const metadata: Metadata = { title: "Resources" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const items = (await listPublished({ type: "resource" })).map(cardOf) as unknown as Pub[];
  return (<><PageHero eyebrow="Downloads" title="Resources" lead="Guides and downloadable materials with version and review dates." /><PubExplorer items={items} lockType="resource" /></>);
}
