import { pageMeta } from "@/lib/seo";
import { db } from "@/lib/db";
import { listPublished, cardOf } from "@/lib/content";
import { Hero } from "@/components/home/Hero";
import { Ticker, HowItWorks, SafetyCorner, CtaBanner, Impact, FaqSection } from "@/components/home/Sections";
import { OverlayCard, MiniRow, type Pub } from "@/components/ui/PubCards";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Button } from "@/components/ui/Button";
import { fmtDate } from "@/lib/format";

import { DailyDose } from "@/components/home/DailyDose";
import { today } from "@/lib/doses";
import { getUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const pubs = await listPublished();
  const cards = pubs.map(cardOf) as unknown as Pub[];
  const bulletins = pubs.filter((p) => p.type === "bulletin" && p.bulletinStatus !== "withdrawn").slice(0, 3);
  const reading = cards.filter((c) => c.type !== "bulletin");
  const [enq, faqs] = await Promise.all([db.find("enquiries", { isSample: { $ne: true } }), db.find("faqs", { published: true }, { limit: 4 })]);
  const real = enq.filter((e) => !e.isSample);
  const stats = { enquiries: real.length, responded: real.filter((e) => ["Responded", "Closed"].includes(e.status)).length, publications: pubs.filter((p) => !p.isSample).length, hasData: real.length > 0, period: `All time to ${fmtDate(new Date().toISOString())}` };
  return (
    <>
      <Hero />
      <DailyDose {...today()} signedIn={!!(await getUser())} />
      <Ticker />
      <HowItWorks />

      <section data-nav="light" className="section pt-0">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Latest publications</p><SplitHeading text="Worth reading" className="h-display mt-2 text-4xl sm:text-5xl" /></div><Reveal><Button href="/publications" variant="ghost" arrow>View all</Button></Reveal></div>
          <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            {reading[0] && <Reveal><OverlayCard p={reading[0]} big className="min-h-[440px] h-full" /></Reveal>}
            <Reveal delay={0.05} className="card p-3"><p className="px-3 pb-1 pt-3 text-xs font-bold text-ink-3">More to read</p><ul className="flex flex-col">{reading.slice(1, 5).map((p, i) => <MiniRow key={p.id} p={p} i={i} />)}</ul></Reveal>
          </div>
        </div>
      </section>

      <SafetyCorner items={bulletins as never} />
      <CtaBanner />
      <Impact stats={stats} />
      <FaqSection items={faqs.map((f) => ({ id: f._id, q: f.question, a: f.answer }))} />
    </>
  );
}

export const metadata = pageMeta("/", "Drug Information Unit, FMC Keffi", "Ask the Drug Information Unit at Federal Medical Centre Keffi about medicines. Pharmacist answers, safety alerts and health education.");
