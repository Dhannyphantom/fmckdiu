"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Check, X, Flame, Trophy, RotateCcw, Lightbulb, Zap, MoveHorizontal } from "lucide-react";

type Q = { claim: string; fact: boolean; why: string; tip: string };
const C = ["#f5b931", "#4ade80", "#fb7185", "#60a5fa", "#ffffff"];
const RANKS = ["Curious intern", "Sharp dispenser", "Senior pharmacist", "Chief of myth busting"];

/** Capsules exploding from the middle. Positions are fixed so renders stay stable. */
const Burst = ({ n = 26 }: { n?: number }) => (
  <div aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
    {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, r = 160 + (i % 5) * 55; return (
      <motion.span key={i} className="absolute left-1/2 top-1/2 h-3 w-7 rounded-full" style={{ background: `linear-gradient(90deg, ${C[i % 5]} 50%, ${C[(i + 2) % 5]} 50%)` }}
        initial={{ x: 0, y: 0, opacity: 1, scale: 0 }} animate={{ x: Math.cos(a) * r, y: [0, Math.sin(a) * r, Math.sin(a) * r + 180], rotate: 360 + i * 40, scale: 1.2, opacity: [1, 1, 0] }} transition={{ duration: 1.6, ease: "easeOut" }} />); })}
  </div>
);

const Pal = ({ mood }: { mood: "idle" | "happy" | "sad" }) => (
  <motion.svg aria-hidden width="48" height="48" className="shrink-0" viewBox="0 0 64 64" animate={mood === "happy" ? { y: [0, -18, 0, -10, 0], rotate: [0, -20, 20, 0] } : mood === "sad" ? { x: [0, -8, 8, -6, 6, 0] } : { y: [0, -5, 0], rotate: [-8, 8, -8] }} transition={{ duration: mood === "idle" ? 3 : 0.8, repeat: mood === "idle" ? Infinity : 0 }}>
    <rect x="14" y="3" width="36" height="58" rx="18" fill="#fff" /><path d="M14 33h36v10a18 18 0 0 1-36 0z" fill="#f5b931" />
    <g stroke="#04201a" strokeWidth="3" strokeLinecap="round" fill="none"><circle cx="25" cy="20" r="1.6" /><circle cx="39" cy="20" r="1.6" /><path d={mood === "happy" ? "M24 26q8 9 16 0" : mood === "sad" ? "M25 30q7-7 14 0" : "M26 27q6 4 12 0"} /></g>
  </motion.svg>
);

function Xp({ to }: { to: number }) {
  const v = useMotionValue(0); const text = useTransform(v, (n) => `${Math.round(n)} XP`);
  useEffect(() => { const a = animate(v, to, { duration: 0.9 }); return a.stop; }, [to, v]);
  return <motion.span>{text}</motion.span>;
}

export function DoseArcade({ day, set }: { day: string; set: Q[] }) {
  const ref = useRef<HTMLDivElement>(null); const seen = useInView(ref, { once: true, amount: 0.35 });
  const still = useReducedMotion();
  const [started, setStarted] = useState(false); const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]); const [streak, setStreak] = useState(0);
  const x = useMotionValue(0); const tilt = useTransform(x, [-200, 200], [-14, 14]);
  const yes = useTransform(x, [20, 110], [0, 1]), no = useTransform(x, [-110, -20], [1, 0]);
  const q = set[at]; const over = at >= set.length; const answered = answers.length > at;
  const right = answered && answers[at] === q.fact;
  const score = answers.filter((a, i) => a === set[i].fact).length;
  let combo = 0; answers.forEach((a, i) => { combo = a === set[i].fact ? combo + 1 : 0; });
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem("diu-streak") ?? "{}"); if (Date.parse(day) - Date.parse(d.day) <= 864e5) setStreak(d.n); } catch {} }, [day]);
  const answer = (g: boolean) => { if (!answered) setAnswers([...answers, g]); x.set(0); };
  const next = () => {
    if (at === set.length - 1) try {
      const d = JSON.parse(localStorage.getItem("diu-streak") ?? "{}");
      const n = d.day === day ? d.n : Date.parse(day) - Date.parse(d.day) === 864e5 ? d.n + 1 : 1;
      localStorage.setItem("diu-streak", JSON.stringify({ day, n })); setStreak(n);
    } catch {}
    setAt(at + 1);
  };
  const big = "flex flex-1 items-center justify-center gap-2 rounded-full border-b-[6px] py-[clamp(.6rem,1.8svh,1rem)] text-lg font-extrabold text-[#04201a]";
  return (
    <div ref={ref} className="flex h-[calc(100svh-10rem)] max-h-[760px] min-h-[500px] flex-col" style={{ perspective: 1400 }}>
      <h2 aria-label="Daily Dose" className="h-display text-[clamp(2rem,min(10vw,6.5svh),4.25rem)]">{"Daily Dose".split("").map((ch, i) => <motion.span aria-hidden key={i} className={`inline-block whitespace-pre ${i > 5 ? "text-primary" : ""}`} initial={{ y: -90, rotate: -40, opacity: 0 }} animate={seen ? { y: 0, rotate: 0, opacity: 1 } : {}} transition={{ type: "spring", stiffness: 260, damping: 11, delay: i * 0.08 }}>{ch}</motion.span>)}</h2>
      <motion.div initial={{ rotateX: 55, y: 140, opacity: 0, scale: 0.85 }} animate={seen ? { rotateX: 0, y: 0, opacity: 1, scale: 1 } : {}} transition={{ type: "spring", stiffness: 70, damping: 13, delay: 0.5 }}
        className="relative mt-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[40px] border-[6px] border-[#f5b931] bg-[#04201a] text-white shadow-[0_14px_0_#a5761a]">
        <div aria-hidden className="flex justify-between px-6 pt-2">{Array.from({ length: 14 }, (_, i) => <motion.span key={i} className="h-2.5 w-2.5 rounded-full bg-[#f5b931]" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.12 }} />)}</div>
        <div className="flex items-center justify-between gap-2 px-4 pt-1 text-xs sm:text-sm font-extrabold sm:px-8">
          <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2"><motion.span animate={{ scale: [1, 1.35, 1] }} transition={{ repeat: Infinity, duration: 1 }}><Flame size={18} className="text-[#fb923c]" /></motion.span>{streak}-day streak</span>
          <Pal mood={!answered || over ? (over && score > 1 ? "happy" : "idle") : right ? "happy" : "sad"} />
          <span className="rounded-full bg-[#f5b931] px-3 py-2 text-[#04201a]"><Xp to={score * 100} /></span>
        </div>
        <div aria-hidden className="mx-auto flex gap-3 rounded-full bg-white/10 p-1.5">{set.map((item, i) => { const done = answers.length > i; const good = done && answers[i] === item.fact; return <motion.span key={i} animate={done ? { scale: [1, 1.6, 1] } : i === at && started ? { scale: [1, 1.15, 1] } : {}} transition={{ repeat: done ? 0 : Infinity, duration: 0.9 }} className={`grid h-6 w-6 place-items-center rounded-full ${done ? (good ? "bg-[#4ade80]" : "bg-[#fb7185]") : "bg-white/25"} text-[#04201a]`}>{done && (good ? <Check size={20} /> : <X size={20} />)}</motion.span>; })}</div>
        {!still && answered && right && !over && <Burst key={at} />}
        {!still && over && <Burst key="end" n={40} />}
        <AnimatePresence mode="wait">
          <motion.div key={!started ? "start" : at} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: -90, opacity: 0 }} transition={{ duration: 0.45 }} data-lenis-prevent={over || undefined} className="flex min-h-0 flex-1 flex-col gap-[2svh] overflow-y-auto p-4 [justify-content:safe_center] sm:px-8">
            {!started ? (
              <div className="text-center">
                <motion.button whileHover={{ scale: 1.08, rotate: 0 }} whileTap={{ scale: 0.9 }} animate={{ rotate: [-6, 6, -6] }} transition={{ repeat: Infinity, duration: 2.4 }} onClick={() => setStarted(true)} className="mx-auto flex h-[clamp(4.5rem,13svh,7rem)] w-full max-w-xs overflow-hidden rounded-full font-display text-2xl font-extrabold text-[#04201a] shadow-2xl">
                  <span className="grid w-1/2 place-items-center bg-[#f5b931]">Open</span><span className="grid w-1/2 place-items-center bg-white">me</span>
                </motion.button>
                <p className="mt-6 text-lg text-white/80">Three claims inside. Bust the myths and keep your streak alive.</p>
              </div>
            ) : over ? (
              <div className="text-center" role="status">
                <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: [0, 1.3, 1], rotate: 0 }} transition={{ duration: 0.8 }} className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-[#f5b931] text-[#04201a]"><Trophy size={48} /></motion.div>
                <p className="mt-4 font-display text-3xl font-extrabold">{RANKS[score]}</p><p className="text-white/70">{score} of {set.length} correct</p>
                <ul className="mt-5 flex flex-col gap-2 text-left">{set.map((item, i) => <motion.li key={item.claim} initial={{ rotateX: -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ delay: 0.5 + i * 0.3, type: "spring" }} className="flex gap-3 rounded-2xl bg-white p-4 font-semibold text-[#04201a]"><Lightbulb size={20} className="shrink-0 text-[#b7791f]" />{item.tip}</motion.li>)}</ul>
                <button onClick={() => { setAt(0); setAnswers([]); setStarted(false); }} className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-white/40 px-6 py-3 font-bold"><RotateCcw size={16} />Play again</button>
              </div>
            ) : (<>
              <motion.div drag={answered ? false : "x"} dragSnapToOrigin dragElastic={0.7} dragConstraints={{ left: 0, right: 0 }} style={{ x, rotate: tilt }} onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 100) answer(info.offset.x > 0); }}
                animate={answered && !right ? { x: [0, -16, 16, -10, 10, 0] } : {}} className={`relative rounded-[28px] bg-white p-4 text-center text-[#04201a] ${answered ? "" : "cursor-grab touch-pan-y active:cursor-grabbing"}`}>
                <motion.span aria-hidden style={{ opacity: yes }} className="absolute left-3 top-3 -rotate-12 rounded-lg border-4 border-[#15803d] px-2 font-black text-[#15803d]">FACT</motion.span>
                <motion.span aria-hidden style={{ opacity: no }} className="absolute right-3 top-3 rotate-12 rounded-lg border-4 border-[#be123c] px-2 font-black text-[#be123c]">MYTH</motion.span>
                <p className="py-[2svh] font-display text-[clamp(1.1rem,3svh,1.75rem)] font-extrabold leading-snug">{q.claim}</p>
                {answered ? <motion.span initial={{ scale: 4, rotate: 30, opacity: 0 }} animate={{ scale: 1, rotate: -10, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 16 }} className={`inline-block rounded-xl border-[5px] px-5 py-1 text-3xl font-black ${q.fact ? "border-[#15803d] text-[#15803d]" : "border-[#be123c] text-[#be123c]"}`}>{q.fact ? "FACT" : "MYTH"}</motion.span>
                  : <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[#52645c]"><MoveHorizontal size={16} />Swipe left for myth, right for fact</p>}
              </motion.div>
              {!answered ? (
                <div className="flex gap-3">
                  <motion.button whileHover={{ y: -5, rotate: -2 }} whileTap={{ y: 4 }} onClick={() => answer(false)} className={`${big} border-[#be123c] bg-[#fb7185]`}><X />Myth</motion.button>
                  <motion.button whileHover={{ y: -5, rotate: 2 }} whileTap={{ y: 4 }} onClick={() => answer(true)} className={`${big} border-[#15803d] bg-[#4ade80]`}><Check />Fact</motion.button>
                </div>
              ) : (
                <motion.div role="status" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
                  <p className="flex items-center gap-2 text-xl font-extrabold text-[#f5b931]">{right ? <><Zap />{combo > 1 ? `Combo x${combo}!` : "Nailed it! +100 XP"}</> : "Ooh, not this time."}</p>
                  <p className="mt-1 text-sm text-white/85 sm:text-base">{q.why}</p>
                  <button onClick={next} className="mt-3 w-full rounded-full bg-[#f5b931] py-3 text-lg font-extrabold text-[#04201a]">{at === set.length - 1 ? "Reveal my rank" : "Next claim"}</button>
                </motion.div>
              )}
            </>)}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
