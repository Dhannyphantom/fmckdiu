import { pageMeta } from "@/lib/seo";
import { listPublished, cardOf } from "@/lib/content";
import { PubShelf } from "@/components/ui/PubShelf";
import type { Pub } from "@/components/ui/PubCards";

export const metadata = pageMeta("/publications", "Drug Information Publications", "Articles, newsletters and resources from the pharmacists of the FMC Keffi Drug Information Unit.");
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const sp = await searchParams;
  const items = (await listPublished()).map(cardOf) as unknown as Pub[];
  return <PubShelf key={sp.type ?? "x"} items={items} initialType={sp.type} />;
}
