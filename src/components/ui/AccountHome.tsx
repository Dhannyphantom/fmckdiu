"use client";
import { motion, MotionConfig } from "motion/react";
import { Bookmark, FileSearch, Flame, MessageCircleQuestion, MessagesSquare, Reply, BadgeCheck, Send, Microscope, ShieldCheck, ArrowRight } from "lucide-react";
import { TLink } from "@/components/motion/TLink";
import { PharmaScene } from "@/components/motion/Pharma";

const rise = (i: number) => ({ initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { delay: i * 0.12, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } });
const C = ["#f5b931", "#4ade80", "#fb7185", "#60a5fa"];

export function AccountBanner({ name }: { name: string }) {
  return (
    <header data-nav="dark" className="overflow-hidden rounded-b-[48px] bg-[#04201a] pb-8 pt-28 text-white">
      <div className="wrap grid items-center gap-6 md:grid-cols-[1.5fr_1fr]">
        <motion.div {...rise(1)}><h1 className="h-display text-[clamp(2.4rem,6vw,4.5rem)]">Welcome, {name}</h1><p className="mt-4 max-w-md text-lg text-white/80">Your own corner of the Drug Information Unit: ask, follow your answers and learn something daily.</p></motion.div>
        <div className="hidden md:block"><PharmaScene /></div>
      </div>
    </header>
  );
}

type Props = { verified: boolean; saved: number; waiting: number; total: number; recent: { id: string; reference: string; drug: string; status: string; date: string }[] };
export function AccountHome({ verified, saved, waiting, total, recent }: Props) {
  const actions = [["Ask a question", "About any medicine", "/ask-the-diu", MessageCircleQuestion], ["Daily Dose", "Keep your streak", "/#todays-dose", Flame], ["Join discussions", "Learn with others", "/community", MessagesSquare], ["Read articles", "From our pharmacists", "/publications", FileSearch]] as const;
  const steps = [[Send, "You ask", "Tell us your question in your own words."], [Microscope, "We research", "A pharmacist checks trusted references."], [ShieldCheck, "It is reviewed", "The answer is checked before release."], [Reply, "You are answered", "Read it here. We email you too."]] as const;
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-12">
        <div className="grid gap-4 sm:grid-cols-2">{actions.map(([t, help, href, Glyph], i) => <motion.div key={href} {...rise(i)} whileHover={{ y: -8, rotate: i % 2 ? 1.5 : -1.5 }}><TLink href={href} className="group block rounded-[32px]"><span className="flex items-center gap-4 rounded-[32px] p-6 text-[#04201a]" style={{ background: C[i] }}><span className="grid h-14 w-14 place-items-center rounded-full bg-white"><Glyph /></span><span className="flex-1"><b className="block font-display text-xl font-extrabold">{t}</b><span className="text-sm">{help}</span></span><ArrowRight className="transition-transform group-hover:translate-x-2" /></span></TLink></motion.div>)}</div>
        <motion.div {...rise(0)} className="grid grid-cols-3 gap-3 text-center">{([[FileSearch, "Questions", total], [Reply, "Need your reply", waiting], [Bookmark, "Saved", saved]] as const).map(([Glyph, label, n]) => <div key={label} className="rounded-[999px] border-2 bg-surface px-2 py-6"><Glyph className="mx-auto text-primary" /><p className="font-display text-4xl font-extrabold">{n}</p><p className="text-xs font-semibold text-ink-2">{label}</p></div>)}</motion.div>
        <section><h2 className="h-display text-3xl">What to expect</h2><ol className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{steps.map(([Glyph, t, d], i) => <motion.li key={t} {...rise(i)} className="rounded-[28px] border-2 bg-surface p-5"><motion.span animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3, delay: i * 0.4 }} className="grid h-12 w-12 place-items-center rounded-full text-[#04201a]" style={{ background: C[i] }}><Glyph size={22} /></motion.span><b className="mt-4 block">{i + 1}. {t}</b><p className="mt-1 text-sm text-ink-2">{d}</p></motion.li>)}</ol></section>
        <section><h2 className="h-display text-3xl">Your recent questions</h2>
          {!recent.length && <p className="mt-4 rounded-[28px] bg-primary-tint p-6">No questions yet. <TLink href="/ask-the-diu" className="font-bold text-primary underline">Ask your first one</TLink>.</p>}
          <ul className="mt-5 flex flex-col gap-3">{recent.map((e, i) => <motion.li key={e.id} {...rise(i)}><TLink href={`/account/enquiries/${e.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-full border-2 bg-surface px-6 py-4 hover:border-primary"><span><b>{e.reference}</b><span className="block text-xs text-ink-3">{e.drug} · {e.date}</span></span><span className="rounded-full bg-primary-tint px-3 py-1 text-xs font-bold text-primary">{e.status === "Awaiting requester" ? "Needs your reply" : e.status}</span></TLink></motion.li>)}</ul></section>
        {!verified && <motion.div {...rise(0)} className="flex flex-wrap items-center gap-4 rounded-[32px] bg-[#04201a] p-6 text-white"><BadgeCheck size={40} className="text-[#f5b931]" /><p className="min-w-52 flex-1"><b className="block">Are you a health professional?</b><span className="text-sm text-white/75">Get a verified badge for community discussions.</span></p><TLink href="/account/profile" className="rounded-full bg-[#f5b931] px-6 py-3 font-bold text-[#04201a]">Request verification</TLink></motion.div>}
      </div>
    </MotionConfig>
  );
}
