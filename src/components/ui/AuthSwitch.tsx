"use client";
import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { BadgeCheck, Flame, MessagesSquare, Pill, FileSearch, ShieldCheck } from "lucide-react";
import { BareAuth, LoginForm, RegisterForm } from "./AuthForms";
import { Icon } from "@/components/motion/Pharma";
import { px, HERO } from "@/lib/images";

type Mode = "login" | "register";
const SCENES = {
  login: { img: HERO.consult, line: "Welcome back to evidence you can trust.", chips: [[Flame, "Your Daily Dose is ready"], [FileSearch, "Track your enquiries"], [BadgeCheck, "Pharmacist reviewed"]] },
  register: { img: HERO.main, line: "Join the conversation on safer medicine use.", chips: [[Pill, "Ask about any medicine"], [MessagesSquare, "Join daily discussions"], [ShieldCheck, "Your details stay private"]] },
} as const;
const SPOTS = ["left-4 top-4", "right-4 top-1/3 hidden sm:flex", "left-6 bottom-28 hidden sm:flex"];
const SLIDE = { type: "spring", stiffness: 120, damping: 20 } as const;

export function AuthSwitch({ initial, next }: { initial: Mode; next?: string }) {
  const [mode, setMode] = useState<Mode>(initial);
  const scene = SCENES[mode]; const reg = mode === "register";
  const swap = (to: Mode) => { setMode(to); window.history.replaceState(null, "", `/${to}`); };
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto grid w-full max-w-5xl gap-3 rounded-[36px] border bg-gradient-to-br from-primary-tint via-surface to-[#fff4d6] p-3 shadow-2xl dark:to-surface md:min-h-[660px] md:grid-cols-2">
        <motion.div layout transition={SLIDE} className={`relative z-10 h-56 overflow-hidden rounded-[28px] bg-[#04201a] text-white md:h-auto ${reg ? "md:order-1" : "md:order-2"}`}>
          <AnimatePresence initial={false}>
            <motion.img key={mode} src={px(scene.img, 1000)} alt="" referrerPolicy="no-referrer" initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} className="absolute inset-0 h-full w-full object-cover" />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-[#04201a] via-transparent to-transparent" />
          {scene.chips.map(([Glyph, text], i) => (
            <motion.div key={text} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }} transition={{ delay: 0.35 + i * 0.15, y: { repeat: Infinity, duration: 4 + i, ease: "easeInOut" } }} className={`absolute flex items-center gap-2 rounded-2xl bg-white/90 py-2 pl-2 pr-4 text-[13px] font-bold text-[#04201a] shadow-xl backdrop-blur ${SPOTS[i]}`}>
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#f5b931]"><Glyph size={17} /></span>{text}
            </motion.div>))}
          <span className="drift absolute bottom-24 right-6 text-[#f5b931]"><Icon k="capsule" size={70} /></span>
          <p className="h-display absolute inset-x-6 bottom-6 text-2xl md:text-3xl">{scene.line}</p>
        </motion.div>
        <motion.div layout="position" transition={SLIDE} className={`flex flex-col justify-center p-5 md:p-9 ${reg ? "md:order-2" : "md:order-1"}`}
          onClickCapture={(e) => {
            const href = (e.target as HTMLElement).closest("a")?.getAttribute("href");
            if (href === "/login" || href === "/register") { e.preventDefault(); e.stopPropagation(); swap(href.slice(1) as Mode); }
          }}>
          <img src="/fmck-logo.png" alt="FMC Keffi" className="mb-6 h-14 w-14 rounded-full bg-white p-0.5" />
          <div role="group" aria-label="Choose sign in or create account" className="mb-6 flex w-fit rounded-full border bg-surface p-1">
            {(["login", "register"] as const).map((m) => <button key={m} aria-pressed={mode === m} onClick={() => swap(m)} className={`relative rounded-full px-5 py-2 text-sm font-bold ${mode === m ? "text-white" : "text-ink-2"}`}>
              {mode === m && <motion.span layoutId="auth-pill" transition={SLIDE} className="absolute inset-0 rounded-full bg-primary" />}<span className="relative">{m === "login" ? "Sign in" : "Create account"}</span></button>)}
          </div>
          <BareAuth.Provider value>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={mode} initial={{ opacity: 0, x: reg ? 40 : -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                {reg ? <RegisterForm /> : <LoginForm next={next} />}
              </motion.div>
            </AnimatePresence>
          </BareAuth.Provider>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
