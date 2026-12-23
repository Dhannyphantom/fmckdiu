"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Send } from "lucide-react";
import { api } from "@/lib/client";
import { useToast } from "@/components/motion/Providers";

export function SubscribeBox({ compact }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try { await api("/api/subscribe", { body: { email, consent } }); setDone(true); }
    catch (err) { toast((err as Error).message.includes("consent") ? "Please tick the consent box" : (err as Error).message, "error"); }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className={compact ? "mt-3" : ""}>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.p key="d" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2 text-sm font-semibold text-teal"><Check size={16} /> Subscribed. Thank you!</motion.p>
        ) : (
          <motion.div key="f" exit={{ opacity: 0, y: -10 }}>
            <div className="flex gap-2">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" className={compact ? "min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-teal" : "input"} />
              <button disabled={busy} aria-label="Subscribe" className={`flex shrink-0 items-center justify-center rounded-full bg-teal text-white ${compact ? "h-10 w-10" : "px-5 text-sm font-semibold"}`}>{compact ? <Send size={15} /> : "Sign up"}</button>
            </div>
            <label className={`mt-2 flex items-start gap-2 text-[11.5px] ${compact ? "text-white/55" : "text-ink-3"}`}>
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[var(--teal)]" />I agree to receive DIU publications and can unsubscribe at any time.
            </label>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
