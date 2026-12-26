"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, Flip);

/* ---------- contexts ---------- */
type Toast = { id: number; kind: "ok" | "error" | "info"; text: string };
const ToastCtx = createContext<(text: string, kind?: Toast["kind"]) => void>(() => {});
const NavCtx = createContext<(href: string) => void>(() => {});
const ThemeCtx = createContext<{ dark: boolean; toggle: () => void }>({ dark: false, toggle: () => {} });
export const useToast = () => useContext(ToastCtx);
export const useTransitionNav = () => useContext(NavCtx);
export const useTheme = () => useContext(ThemeCtx);

const EASE = [0.65, 0, 0.25, 1] as const;

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dark, setDark] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });

  /* theme */
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  const toggle = useCallback(() => {
    setDark((d) => {
      document.documentElement.classList.toggle("dark", !d);
      try { localStorage.setItem("diu-theme", !d ? "dark" : "light"); } catch {}
      return !d;
    });
  }, []);


  /* navigation: the page stays usable, only a thin top bar shows */
  const [pending, start] = useTransition();
  const go = useCallback((href: string) => start(() => router.push(href)), [router]);

  /* toasts */
  const push = useCallback((text: string, kind: Toast["kind"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);

  return (
    <ThemeCtx.Provider value={{ dark, toggle }}>
      <NavCtx.Provider value={go}>
        <ToastCtx.Provider value={push}>
          <motion.div className="progress-bar" style={{ scaleX: progress }} />
          {children}

          {pending && <motion.div role="status" aria-label="Loading page" className="progress-bar" style={{ height: 3, background: "var(--teal)" }} initial={{ scaleX: 0 }} animate={{ scaleX: 0.9 }} transition={{ duration: 4, ease: "easeOut" }} />}

          <div className="pointer-events-none fixed bottom-4 right-4 z-[130] flex w-[min(92vw,360px)] flex-col gap-2" aria-live="polite">
            <AnimatePresence>
              {toasts.map((t) => (
                <motion.div key={t.id} layout initial={{ opacity: 0, y: 24, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 60, scale: 0.95 }} transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="card pointer-events-auto flex items-start gap-3 p-3.5 text-sm" role="status">
                  {t.kind === "ok" ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-ok" /> : t.kind === "error" ? <AlertTriangle size={18} className="mt-0.5 shrink-0 text-bad" /> : <Info size={18} className="mt-0.5 shrink-0 text-primary" />}
                  <span className="flex-1">{t.text}</span>
                  <button aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="text-ink-3 hover:text-ink"><X size={15} /></button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </ToastCtx.Provider>
      </NavCtx.Provider>
    </ThemeCtx.Provider>
  );
}

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, Flip };
