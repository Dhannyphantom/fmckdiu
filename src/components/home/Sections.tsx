"use client";
import { ArrowUpRight } from "lucide-react";
import { TLink } from "@/components/motion/TLink";
import { Marquee } from "@/components/motion/Marquee";
import { Reveal, Stagger, Item } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Counter } from "@/components/motion/Counter";
import { Button } from "@/components/ui/Button";
import { Accordion } from "@/components/ui/Accordion";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { fmtDate } from "@/lib/format";
import { px, HERO } from "@/lib/images";

export function Ticker() {
  const items = ["Evidence-based answers", "Independent review", "Medication safety bulletins", "Traceable enquiries", "Moderated community", "Educational, never emergency care"];
  return (
    <div data-nav="dark" className="bg-navy py-3.5 text-white">
      <Marquee speed={46}>{items.map((t) => <span key={t} className="mx-7 flex items-center gap-7 whitespace-nowrap text-[13px] font-medium text-white/80">{t}<span className="h-1 w-1 rounded-full bg-teal" /></span>)}</Marquee>
    </div>
  );
}

export function HowItWorks() {
  const steps = [["Ask", "Tell us the medicine, your question and the context. A short guided form keeps it quick."], ["We research", "A pharmacist searches and appraises the evidence. A second pharmacist reviews it."], ["You get a referenced answer", "Track progress with your reference number. Sources and reviewers are always shown."]];
  return (
    <section data-nav="light" className="section">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="zoom relative aspect-[5/4] overflow-hidden rounded-[32px] bg-surface-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={px(HERO.consult, 1000)} alt="A pharmacist advising a patient" loading="lazy" referrerPolicy="no-referrer" className="photo zoom-i absolute inset-0 h-full w-full object-cover" />
        </Reveal>
        <div>
          <p className="eyebrow">How it works</p>
          <SplitHeading text="A straight line from question to answer." className="h-display mt-3 text-4xl sm:text-5xl" />
          <Stagger className="mt-8">
            {steps.map(([t, d], i) => (
              <Item key={t}><div className="group flex gap-5 border-t py-5 transition-[padding] duration-300 hover:pl-2"><span className="font-display text-sm font-bold text-ink-3 transition-colors group-hover:text-primary">0{i + 1}</span><div><h3 className="font-display text-xl font-bold">{t}</h3><p className="mt-1 max-w-md text-[15px] text-ink-2">{d}</p></div></div></Item>
            ))}
          </Stagger>
          <Reveal className="mt-4"><Button href="/ask-the-diu" arrow>Start an enquiry</Button></Reveal>
        </div>
      </div>
    </section>
  );
}

export function SafetyCorner({ items }: { items: { slug: string; title: string; severity?: string; issuingSource?: string; issueDate?: string; summary: string }[] }) {
  return (
    <section data-nav="light" className="section bg-bg-soft">
      <div className="wrap grid gap-10 lg:grid-cols-[.8fr_1.4fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Drug safety corner</p>
          <SplitHeading text="Alerts you can verify." className="h-display mt-3 text-4xl sm:text-5xl" />
          <Reveal delay={0.1}><p className="mt-4 max-w-sm text-ink-2">Every bulletin shows its source, issue date and the action expected.</p></Reveal>
          <Reveal delay={0.15} className="mt-6"><Button href="/drug-alerts" variant="ghost" arrow>All bulletins</Button></Reveal>
        </div>
        <Stagger className="flex flex-col">
          {items.length === 0 && <p className="text-sm text-ink-2">No active bulletins right now.</p>}
          {items.map((b) => (
            <Item key={b.slug}>
              <TLink href={`/drug-alerts/${b.slug}`} className="group flex items-start gap-4 border-t py-6 first:border-t-0 first:pt-0">
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">{b.severity && <StatusBadge status={b.severity} label={`${b.severity} priority`} />}<span className="text-xs text-ink-3">{fmtDate(b.issueDate)} · {b.issuingSource}</span></div>
                  <h3 className="font-display text-xl font-bold leading-snug transition-colors group-hover:text-primary">{b.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-[15px] text-ink-2">{b.summary}</p>
                </div>
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white"><ArrowUpRight size={16} /></span>
              </TLink>
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function CtaBanner() {
  return (
    <section className="wrap section">
      <Reveal>
        <div data-nav="dark" className="relative isolate overflow-hidden rounded-[32px] bg-navy px-6 py-16 text-white sm:px-14 sm:py-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={px("38774686", 1400)} alt="" loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/85 to-navy/20" />
          <p className="eyebrow !text-[#5fd3c8]">Got a medicine question?</p>
          <SplitHeading text="Real evidence. Real answers." className="h-display mt-3 max-w-xl text-4xl sm:text-5xl" />
          <p className="mt-4 max-w-md text-white/75">Every response lists how we searched, what we found and who reviewed it.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Button href="/ask-the-diu" variant="light" size="lg" arrow>Ask the DIU</Button><Button href="/track-request" variant="ghost" size="lg" className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20">Track an enquiry</Button></div>
        </div>
      </Reveal>
    </section>
  );
}

export function Impact({ stats }: { stats: { enquiries: number; responded: number; publications: number; period: string; hasData: boolean } }) {
  if (!stats.hasData) return null;
  return (
    <section className="wrap pb-6"><Reveal><div className="grid gap-6 rounded-[28px] border p-8 sm:grid-cols-3">
      {[[stats.enquiries, "Enquiries received"], [stats.responded, "Responses delivered"], [stats.publications, "Publications live"]].map(([n, l]) => <div key={l as string}><p className="font-display text-5xl font-extrabold"><Counter value={n as number} /></p><p className="mt-1 text-sm text-ink-2">{l}</p></div>)}
      <p className="text-xs text-ink-3 sm:col-span-3">From verified system records · {stats.period}</p></div></Reveal></section>
  );
}

export function FaqSection({ items }: { items: { id: string; q: string; a: string }[] }) {
  return (
    <section data-nav="light" className="section pt-8">
      <div className="wrap grid gap-10 lg:grid-cols-[.8fr_1.4fr] lg:gap-20">
        <div><p className="eyebrow">FAQ</p><SplitHeading text="Common questions" className="h-display mt-3 text-4xl sm:text-5xl" /><Reveal delay={0.1} className="mt-5"><Button href="/faq" variant="ghost" arrow>All FAQs</Button></Reveal></div>
        <Reveal><Accordion items={items} /></Reveal>
      </div>
    </section>
  );
}
