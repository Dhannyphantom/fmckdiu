"use client";
import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { MessageCircle, Pin, Plus, BadgeCheck, Lock } from "lucide-react";
import { TLink } from "@/components/motion/TLink";
import { PillSelect } from "./PillSelect";
import { Icon, PharmaScene } from "@/components/motion/Pharma";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Field, Area, Select } from "./Field";
import { api } from "@/lib/client";
import { DISCUSSION_CATEGORIES } from "@/lib/constants";
import { useToast, useTransitionNav } from "@/components/motion/Providers";
import { ago } from "@/lib/format";

type T = { id: string; title: string; category: string; body: string; createdAt: string; pinned: boolean; locked: boolean; author: string; verified: boolean; replies: number };
export function CommunityBoard({ threads, signedIn }: { threads: T[]; signedIn: boolean }) {
  const [cat, setCat] = useState("all"); const [open, setOpen] = useState(false); const toast = useToast(); const go = useTransitionNav();
  const [f, setF] = useState({ title: "", category: DISCUSSION_CATEGORIES[0], body: "" });
  const [q, setQ] = useState(""); const [sort, setSort] = useState("new");
  const list = threads.filter((t) => (cat === "all" || t.category === cat) && `${t.title} ${t.body}`.toLowerCase().includes(q.trim().toLowerCase()));
  if (sort === "busy") list.sort((a, b) => b.replies - a.replies);
  const start = () => (signedIn ? setOpen(true) : go("/login?next=/community"));
  const latest = threads.slice(0, 3);
  return (
    <MotionConfig reducedMotion="user">
      <header data-nav="dark" className="relative overflow-hidden rounded-b-[48px] bg-[#04201a] pb-16 pt-32 text-white">
        <div className="wrap grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
          <div>
            <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="h-display text-[clamp(2.8rem,7vw,5.5rem)]">The pharmacy round table</motion.h1>
            <p className="mt-5 max-w-md text-lg text-white/80">Moderated conversations on medicines, safety and practice.</p>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={start} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#f5b931] px-8 py-4 text-lg font-extrabold text-[#04201a]"><Plus strokeWidth={3} />Start a discussion</motion.button>
          </div>
          <div className="relative hidden flex-col gap-4 md:flex">
            <span aria-hidden className="drift absolute -right-4 -top-10 text-[#f5b931]"><Icon k="molecule" size={90} /></span>
            {latest.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, scale: 0.4, x: 60 }} animate={{ opacity: 1, scale: 1, x: 0, y: [0, -9, 0] }} transition={{ delay: 0.3 + i * 0.25, y: { repeat: Infinity, duration: 4 + i } }} className={`max-w-xs ${i === 1 ? "self-end" : ""}`}>
                <TLink href={`/community/${t.id}`} className={`block rounded-[28px] px-5 py-4 font-bold text-[#04201a] ${i === 1 ? "rounded-br-md bg-[#72d9a8]" : "rounded-bl-md bg-white"}`}><span className="line-clamp-2">{t.title}</span></TLink>
              </motion.div>))}
          </div>
        </div>
      </header>

      <div className="wrap max-w-4xl py-14">
        <div className="relative z-20 flex flex-col gap-3 sm:flex-row">
          <input className="input flex-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search discussions" aria-label="Search discussions" />
          <PillSelect label="Topic" className="sm:w-60" value={cat} onChange={setCat} options={[{ value: "all", label: "All topics" }, ...DISCUSSION_CATEGORIES]} />
          <PillSelect label="Sort" className="sm:w-52" value={sort} onChange={setSort} options={[{ value: "new", label: "Latest" }, { value: "busy", label: "Most replies" }]} />
        </div>
        <p className="mt-4 text-center text-sm text-ink-2">Please read the <TLink href="/community/guidelines" className="font-semibold text-primary underline">community guidelines</TLink> before posting.</p>
        <ul className="mt-14 flex flex-col gap-10">
          <AnimatePresence mode="popLayout">{list.map((t, i) => { const tint = ["#f5b931", "#4ade80", "#fb7185", "#60a5fa"][i % 4]; return (
            <motion.li layout key={t.id} initial={{ opacity: 0, x: i % 2 ? 70 : -70, rotate: i % 2 ? 3 : -3 }} whileInView={{ opacity: 1, x: 0, rotate: 0 }} viewport={{ once: true }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: "spring", stiffness: 90, damping: 15 }} className={`group relative ${i % 2 ? "sm:ml-14" : "sm:mr-14"}`}>
              <span aria-hidden className="absolute inset-0 rounded-[40px] transition-transform duration-300 group-hover:translate-x-2 group-hover:translate-y-3" style={{ background: tint }} />
              <TLink href={`/community/${t.id}`} className="relative flex gap-5 rounded-[40px] border-2 bg-surface p-6 transition-transform duration-300 group-hover:-translate-y-1 sm:p-8">
                <span aria-hidden className="grid h-20 w-11 shrink-0 -rotate-12 place-items-center rounded-full font-display text-xl font-extrabold text-[#04201a] transition-transform duration-500 group-hover:rotate-12" style={{ background: `linear-gradient(${tint} 50%, #e8efe9 50%)` }}>{t.author[0]}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-3 text-sm font-bold text-primary">{t.category}{t.pinned && <span className="flex items-center gap-1"><Pin size={13} />Pinned</span>}{t.locked && <span className="flex items-center gap-1 text-ink-3"><Lock size={13} />Locked</span>}</span>
                  <b className="mt-2 block font-display text-2xl font-extrabold leading-tight">{t.title}</b>
                  <span className="mt-2 line-clamp-2 text-ink-2">{t.body}</span>
                  <span className="mt-5 flex flex-wrap items-center gap-4 text-sm text-ink-3"><span className="flex items-center gap-1">{t.author}{t.verified && <BadgeCheck size={15} className="text-primary" aria-label="Verified professional" />}</span><span>{ago(t.createdAt)}</span><span className="ml-auto flex items-center gap-2 rounded-full bg-primary-tint px-4 py-2 font-bold text-primary"><MessageCircle size={16} />{t.replies} {t.replies === 1 ? "reply" : "replies"}</span></span>
                </span>
              </TLink>
            </motion.li>); })}</AnimatePresence>
        </ul>
        {!list.length && <div className="rounded-[40px] bg-[#04201a] p-8 text-center text-white"><PharmaScene /><p className="mt-4 font-display text-2xl font-extrabold">Nothing here yet</p><p className="text-white/70">Start the first discussion or change your filters.</p></div>}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Start a discussion">
        <form className="flex flex-col gap-4" onSubmit={async (e) => { e.preventDefault(); try { const r = await api<{ id: string }>("/api/discussions", { body: f }); toast("Discussion posted"); setOpen(false); go(`/community/${r.id}`); } catch (x) { toast((x as Error).message, "error"); } }}>
          <Field label="Title" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /><Select label="Category" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} options={DISCUSSION_CATEGORIES} /><Area label="Your post" required rows={5} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} hint="No patient-identifiable information or individualised medical advice." />
          <Button>Post</Button>
        </form>
      </Modal>
    </MotionConfig>
  );
}
