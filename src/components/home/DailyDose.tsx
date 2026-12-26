"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { TLink } from "@/components/motion/TLink";
import { useToast } from "@/components/motion/Providers";
import { api } from "@/lib/client";
import { REACTIONS } from "@/lib/doses";

type State = { counts: number[]; mine: string | null; comments: { id: string; name: string; text: string }[] };

export function DailyDose({ claim, fact, why, signedIn }: { claim: string; fact: boolean; why: string; signedIn: boolean }) {
  const [guess, setGuess] = useState<boolean | null>(null);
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
    <section id="todays-dose" data-nav="light" className="section">
      <div className="wrap grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="h-display text-4xl sm:text-5xl">Today&rsquo;s dose</h2>
          <p className="mt-2 text-ink-2">Myth or fact? Make your guess.</p>
          <motion.div layout className="mt-6 rounded-[32px] bg-[#04201a] p-7 text-white sm:p-10">
            <p className="font-display text-2xl font-extrabold leading-snug sm:text-4xl">{claim}</p>
            <AnimatePresence mode="wait" initial={false}>
              {guess === null ? (
                <motion.div key="ask" exit={{ opacity: 0, y: -12 }} className="mt-8 grid grid-cols-2 gap-3">
                  {[false, true].map((g) => <motion.button key={String(g)} whileHover={{ y: -4 }} whileTap={{ scale: 0.95 }} onClick={() => setGuess(g)} className="rounded-2xl border border-white/30 py-5 text-lg font-bold hover:bg-white hover:text-[#04201a]">{g ? "Fact" : "Myth"}</motion.button>)}
                </motion.div>
              ) : (
                <motion.div key="why" role="status" initial={{ opacity: 0, rotateX: -70 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ type: "spring", stiffness: 180, damping: 18 }} className="mt-8 rounded-2xl bg-white p-6 text-[#04201a]">
                  <b className="text-xl">{guess === fact ? "You got it." : "Not quite."} It&rsquo;s a {fact ? "fact" : "myth"}.</b>
                  <p className="mt-2">{why}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          <div className="mt-4 flex flex-wrap gap-2">
            {REACTIONS.map((e, i) => (
              <motion.button key={e} whileTap={{ scale: 1.35, rotate: -8 }} disabled={!v} onClick={() => send({ emoji: e })} aria-label={`React ${e}`} aria-pressed={s?.mine === e} className={`rounded-full border px-4 py-2 ${s?.mine === e ? "border-primary bg-primary-tint" : "bg-surface"}`}>
                {e} <span className="text-sm font-semibold">{s?.counts[i] ?? 0}</span>
              </motion.button>
            ))}
          </div>
        </div>
        <div className="card flex flex-col gap-3 p-5 lg:mt-24">
          <h3 className="font-bold">Comments ({s?.comments.length ?? 0})</h3>
          {signedIn ? (
            <div className="flex flex-col gap-2">
              <textarea className="input" rows={2} maxLength={400} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your comment" placeholder="Share a thought. No personal health details." />
              <Button onClick={async () => { if (text.trim().length > 1 && (await send({ text }))) setText(""); }}>Post comment</Button>
            </div>
          ) : <p className="text-sm text-ink-2"><TLink href="/login" className="font-semibold text-primary underline">Sign in</TLink> to comment.</p>}
          <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto" data-lenis-prevent>
            {s?.comments.map((c) => <motion.li initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} key={c.id} className="rounded-2xl bg-surface-2 p-3 text-sm"><b className="block">{c.name}</b>{c.text}</motion.li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
