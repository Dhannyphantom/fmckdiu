"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, X, Flame, Star, Trophy, RotateCcw, Sparkles, Lightbulb, ThumbsUp, Heart, HandHeart, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TLink } from "@/components/motion/TLink";
import { useToast } from "@/components/motion/Providers";
import { api } from "@/lib/client";
import { REACTIONS } from "@/lib/doses";

const ICONS = [ThumbsUp, Heart, Lightbulb, HandHeart];
type State = { counts: number[]; mine: string | null; comments: { id: string; name: string; text: string }[] };

export function DailyDose({ day, set, signedIn }: { day: string; set: { claim: string; fact: boolean; why: string; tip: string }[]; signedIn: boolean }) {
  const [at, setAt] = useState(0); const [answers, setAnswers] = useState<boolean[]>([]); const [streak, setStreak] = useState(0);
  const [s, setS] = useState<State | null>(null);
  const [text, setText] = useState(""); const [v, setV] = useState("");
  const q = set[at]; const answered = answers.length > at; const over = at >= set.length;
  const score = answers.filter((a, i) => a === set[i].fact).length;
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem("diu-streak") ?? "{}"); if (Date.parse(day) - Date.parse(d.day) <= 864e5) setStreak(d.n); } catch {} }, [day]);
  const next = () => {
    if (at === set.length - 1) {
      try {
        const d = JSON.parse(localStorage.getItem("diu-streak") ?? "{}");
        const n = d.day === day ? d.n : Date.parse(day) - Date.parse(d.day) === 864e5 ? d.n + 1 : 1;
        localStorage.setItem("diu-streak", JSON.stringify({ day, n })); setStreak(n);
      } catch {}
    }
    setAt(at + 1);
  };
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
    <section id="todays-dose" data-nav="light" className="section">
      <div className="wrap grid items-stretch gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col">
          <h2 className="h-display text-4xl sm:text-5xl">Daily Dose</h2>
          <p className="mt-2 text-ink-2">Three claims. Call each one myth or fact and keep your streak going.</p>
          <div className="relative mt-6 flex flex-1 flex-col overflow-hidden rounded-[32px] border-b-8 border-[#f5b931] bg-[#04201a] p-6 text-white sm:p-9">
            <div className="flex items-center justify-between gap-3 text-sm font-bold">
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><Flame size={16} className="text-[#f5b931]" />{streak}-day streak</span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><Star size={16} className="text-[#f5b931]" />{score * 100} XP</span>
            </div>
            <div className="mt-5 flex gap-2" aria-hidden>{set.map((x, i) => <span key={i} className={`h-2.5 flex-1 rounded-full transition-colors ${answers.length > i ? (answers[i] === x.fact ? "bg-[#4ade80]" : "bg-[#fb7185]") : i === at ? "bg-white/60" : "bg-white/15"}`} />)}</div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={at} initial={{ opacity: 0, x: 60, rotate: 2 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: -60, rotate: -2 }} className="flex min-h-[320px] flex-1 flex-col justify-between gap-6 pt-7">
                {over ? (
                  <div className="m-auto text-center" role="status">
                    <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring" }} className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-[#f5b931] text-[#04201a]"><Trophy size={46} /></motion.div>
                    <p className="mt-4 font-display text-4xl font-extrabold">{score} of {set.length} correct</p>
                    <h3 className="mt-6 text-left font-display text-xl font-extrabold">Take these home</h3>
                    <ul className="mt-3 flex flex-col gap-2 text-left">{set.map((x, i) => <motion.li key={x.claim} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.15 }} className="flex gap-3 rounded-2xl bg-white p-4 text-[#04201a]"><Lightbulb size={20} className="mt-0.5 shrink-0 text-[#b7791f]" /><span className="font-semibold">{x.tip}</span></motion.li>)}</ul>
                    <p className="mt-4 text-white/75">Come back tomorrow for a new set.</p>
                    <button onClick={() => { setAt(0); setAnswers([]); }} className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 font-bold"><RotateCcw size={16} />Play again</button>
                  </div>
                ) : (<>
                  <p className="font-display text-2xl font-extrabold leading-snug sm:text-4xl">{q.claim}</p>
                  {!answered ? (
                    <div className="grid grid-cols-2 gap-3">
                      {[false, true].map((g) => <motion.button key={String(g)} whileHover={{ y: -4 }} whileTap={{ y: 3 }} onClick={() => setAnswers([...answers, g])} className={`flex flex-col items-center gap-2 rounded-2xl border-b-4 py-5 text-xl font-extrabold text-[#04201a] ${g ? "border-[#15803d] bg-[#4ade80]" : "border-[#be123c] bg-[#fb7185]"}`}>{g ? <Check size={30} /> : <X size={30} />}{g ? "Fact" : "Myth"}</motion.button>)}
                    </div>
                  ) : (
                    <motion.div role="status" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300 }} className="rounded-2xl bg-white p-5 text-[#04201a]">
                      <b className="flex items-center gap-2 text-xl">{answers[at] === q.fact ? <><Sparkles className="text-[#b7791f]" />Correct, +100 XP</> : <><Lightbulb className="text-[#b7791f]" />Not this time</>}</b>
                      <p className="mt-2">It’s a {q.fact ? "fact" : "myth"}. {q.why}</p>
                      <button onClick={next} className="mt-4 w-full rounded-xl bg-[#08653f] py-3 font-bold text-white">{at === set.length - 1 ? "See my score" : "Next claim"}</button>
                    </motion.div>
                  )}
                </>)}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {REACTIONS.map((e, i) => { const Icon = ICONS[i]; return (
              <motion.button key={e} whileTap={{ scale: 1.35, rotate: -8 }} disabled={!v} onClick={() => send({ emoji: e })} aria-label={`React: ${e}`} aria-pressed={s?.mine === e} className={`flex items-center gap-2 rounded-full border px-4 py-2 ${s?.mine === e ? "border-primary bg-primary-tint" : "bg-surface"}`}>
                <Icon size={18} className={s?.mine === e ? "fill-current text-primary" : ""} /> <span className="text-sm font-semibold">{s?.counts[i] ?? 0}</span>
              </motion.button>
            ); })}
          </div>
        </div>
        <div className="card flex flex-col gap-3 p-5 lg:mt-[5.5rem]">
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
        </div>
      </div>
    </section>
  );
}
