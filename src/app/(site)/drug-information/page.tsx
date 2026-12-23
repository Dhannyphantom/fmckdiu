import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageHero } from "@/components/ui/PageHero";
import { DrugList } from "@/components/ui/DrugList";
import { Button } from "@/components/ui/Button";
export const metadata: Metadata = { title: "Drug information library" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const drugs = await db.find("drugs", {}, { sort: { genericName: 1 } });
  return (<><PageHero eyebrow="Drug information" title="Drug library" lead="Concise monographs reviewed by DIU pharmacists. Not every medicine is listed. If you cannot find yours, ask us."><Button href="/ask-the-diu" arrow>Ask a drug question</Button></PageHero><DrugList drugs={drugs as never} /></>);
}
