"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Pin, Plus, BadgeCheck, Lock } from "lucide-react";
import { TLink } from "@/components/motion/TLink";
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
  const list = threads.filter((t) => cat === "all" || t.category === cat);
  return (
    <div className="wrap pb-10 pt-6">
      <div className="grid items-start gap-8 lg:grid-cols-[240px_1fr]">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-28">
        <Button onClick={() => (signedIn ? setOpen(true) : go("/login?next=/community"))}><Plus size={15} />Start a discussion</Button>
        <select className="input lg:hidden" aria-label="Topic" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All topics</option>{DISCUSSION_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="hidden flex-col lg:flex">
          {["all", ...DISCUSSION_CATEGORIES].map((c) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className={`border-l-2 py-2 pl-3 text-left text-sm font-semibold transition-all ${cat === c ? "border-primary pl-5 text-primary" : "border-line text-ink-2 hover:pl-5"}`}>{c === "all" ? "All topics" : c}</button>)}
        </div>
        <p className="text-sm text-ink-2">Moderated space for healthcare professionals and learners. Read the <TLink href="/community/guidelines" className="font-semibold text-primary underline">community guidelines</TLink> first.</p>
      </aside>
      <div>
      <motion.ul layout className="flex flex-col divide-y divide-line border-y border-line">
        <AnimatePresence mode="popLayout">{list.map((t) => (
          <motion.li layout key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} whileHover={{ y: -2 }}>
            <TLink href={`/community/${t.id}`} className="block rounded-xl px-3 py-6 transition-colors hover:bg-primary-tint">
              <div className="flex flex-wrap items-center gap-2 text-xs"><span className="rounded-md bg-teal-tint px-2 py-1 font-bold text-teal">{t.category}</span>{t.pinned && <span className="flex items-center gap-1 font-bold text-primary"><Pin size={12} />Pinned</span>}{t.locked && <span className="flex items-center gap-1 font-bold text-ink-3"><Lock size={12} />Locked</span>}</div>
              <b className="mt-2 block font-display text-xl font-extrabold">{t.title}</b><p className="mt-1 line-clamp-2 text-sm text-ink-2">{t.body}</p>
              <p className="mt-3 flex items-center gap-3 text-xs text-ink-3"><span className="flex items-center gap-1">{t.author}{t.verified && <BadgeCheck size={13} className="text-primary" aria-label="Verified professional" />}</span><span>{ago(t.createdAt)}</span><span className="flex items-center gap-1"><MessageCircle size={12} />{t.replies}</span></p>
            </TLink>
          </motion.li>))}</AnimatePresence>
      </motion.ul>
      {!list.length && <p className="card mt-6 p-8 text-center text-ink-2">No discussions here yet. Start one!</p>}
      </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Start a discussion">
        <form className="flex flex-col gap-4" onSubmit={async (e) => { e.preventDefault(); try { const r = await api<{ id: string }>("/api/discussions", { body: f }); toast("Discussion posted"); setOpen(false); go(`/community/${r.id}`); } catch (x) { toast((x as Error).message, "error"); } }}>
          <Field label="Title" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /><Select label="Category" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} options={DISCUSSION_CATEGORIES} /><Area label="Your post" required rows={5} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} hint="No patient-identifiable information or individualised medical advice." />
          <Button>Post</Button>
        </form>
      </Modal>
    </div>
  );
}
