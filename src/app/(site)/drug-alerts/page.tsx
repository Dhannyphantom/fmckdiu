import { pageMeta } from "@/lib/seo";
import { listPublished, cardOf } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { PubExplorer } from "@/components/ui/PubExplorer";
import type { Pub } from "@/components/ui/PubCards";

export const metadata = pageMeta("/drug-alerts", "Drug Safety Alerts and Bulletins", "Medicine safety alerts and bulletins from the Drug Information Unit, FMC Keffi.");
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const sp = await searchParams;
  const lock = "bulletin";
  const all = (await listPublished()).map(cardOf) as unknown as Pub[];
  const items = lock ? all.filter((p) => p.type === lock) : all;
  return (
    <>
      <PageHero eyebrow="Drug safety" title="Safety bulletins" lead="Alerts, recalls and medication-safety updates with source and date always visible." />
      <PubExplorer key={sp.type ?? "x"} items={items} lockType={lock || undefined} initialType={sp.type} />
    </>
  );
}
