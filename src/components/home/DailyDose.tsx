"use client";
import { useEffect, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { Lightbulb, ThumbsUp, Heart, HandHeart, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TLink } from "@/components/motion/TLink";
import { useToast } from "@/components/motion/Providers";
import { api } from "@/lib/client";
import { DoseArcade } from "./DoseArcade";
import { REACTIONS } from "@/lib/doses";

const ICONS = [ThumbsUp, Heart, Lightbulb, HandHeart];
type State = { counts: number[]; mine: string | null; comments: { id: string; name: string; text: string }[] };

export function DailyDose({ day, set, signedIn }: { day: string; set: { claim: string; fact: boolean; why: string; tip: string }[]; signedIn: boolean }) {
  const [s, setS] = useState<State | null>(null);
  const [text, setText] = useState(""); const [v, setV] = useState("");
  const toast = useToast();
  useEffect(() => {
    let id = "";
    try { id = localStorage.getItem("diu-visitor") ?? ""; } catch {}
    if (!id) { id = crypto.randomUUID(); try { localStorage.setItem("diu-visitor", id); } catch {} }
    setV(id);
    api<State>(`/api/dose?v=${id}`).then(setS).catch(() => {});
  }, []);
  const send = (b: object) => api<State>("/api/dose", { body: { visitor: v, ...b } }).then((r) => { setS(r); return true; }).catch((e: Error) => { toast(e.message, "error"); return false; });
  return (
    <MotionConfig reducedMotion="user">
    <section id="todays-dose" data-nav="light" className="section">
      <div className="wrap grid items-stretch gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex min-w-0 flex-col">
          <DoseArcade day={day} set={set} />
          <div className="mt-8 flex flex-wrap gap-2">
            {REACTIONS.map((e, i) => { const Icon = ICONS[i]; return (
              <motion.button key={e} whileTap={{ scale: 1.35, rotate: -8 }} disabled={!v} onClick={() => send({ emoji: e })} aria-label={`React: ${e}`} aria-pressed={s?.mine === e} className={`flex items-center gap-2 rounded-full border px-4 py-2 ${s?.mine === e ? "border-primary bg-primary-tint" : "bg-surface"}`}>
                <Icon size={18} className={s?.mine === e ? "fill-current text-primary" : ""} /> <span className="text-sm font-semibold">{s?.counts[i] ?? 0}</span>
              </motion.button>
            ); })}
          </div>
        </div>
        <motion.div initial={{ opacity: 0, x: 90, rotate: 4 }} whileInView={{ opacity: 1, x: 0, rotate: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ type: "spring", stiffness: 70, damping: 14, delay: 0.3 }} className="card flex flex-col gap-3 p-5 lg:mt-28">
          <h3 className="font-bold">Discussions ({s?.comments.length ?? 0})</h3>
          {signedIn ? (
            <div className="flex flex-col gap-2">
              <textarea className="input" rows={2} maxLength={400} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your message" placeholder="Share a thought. No personal health details." />
              <Button onClick={async () => { if (text.trim().length > 1 && (await send({ text }))) setText(""); }}>Post to discussion</Button>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl bg-gradient-to-b from-primary-tint to-transparent p-6 text-center">
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="grid h-20 w-20 place-items-center rounded-3xl bg-primary text-white"><MessagesSquare size={38} /></motion.div>
              <p className="font-display text-2xl font-extrabold">Join today’s discussion</p>
              <p className="max-w-xs text-sm text-ink-2">Ask a follow-up, share what you’ve seen and learn with others.</p>
              <Button href="/register" size="lg" arrow>Create free account</Button>
              <TLink href="/login?next=/" className="text-sm font-semibold text-primary underline">I already have an account</TLink>
            </div>
          )}
          <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto" data-lenis-prevent>
            {s?.comments.map((c) => <motion.li initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} key={c.id} className="rounded-2xl bg-surface-2 p-3 text-sm"><b className="block">{c.name}</b>{c.text}</motion.li>)}
          </ul>
        </motion.div>
      </div>
    </section>
    </MotionConfig>
  );
}
