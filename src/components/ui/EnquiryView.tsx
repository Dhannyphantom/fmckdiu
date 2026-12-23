"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { Star, Send } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { Button } from "./Button";
import { Area } from "./Field";
import { api } from "@/lib/client";
import { fmtDate } from "@/lib/format";
import { useToast } from "@/components/motion/Providers";

export type EnqView = { id: string; reference: string; status: string; urgency: string; drug: string; question: string; createdAt: string; messages: { id: string; from: string; text: string; at: string }[]; feedbackGiven: boolean;
  response: null | { question: string; background: string; searchStrategy: string; evidence: string; findings: string; response: string; clinical: string; references: { authors: string; title: string; source: string; year?: number; url?: string }[]; preparedByName: string; reviewerName: string; approvedAt: string; version: number } };

const STEPS = ["Submitted", "Pending review", "Assigned", "In progress", "Responded", "Closed"];

export function EnquiryView({ e, email, onChange }: { e: EnqView; email?: string; onChange: () => void }) {
  const toast = useToast();
  const [msg, setMsg] = useState(""); const [rating, setRating] = useState(0); const [answered, setAnswered] = useState(true); const [fb, setFb] = useState("");
  const idx = Math.max(0, STEPS.indexOf(e.status === "Awaiting requester" ? "Pending review" : e.status === "Reopened" ? "Assigned" : e.status));
  const R = e.response;
  return (
    <div className="flex flex-col gap-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold text-ink-3">Reference</p><h2 className="font-display text-2xl font-extrabold">{e.reference}</h2></div><StatusBadge status={e.status} /></div>
        <p className="mt-3 text-sm"><b>{e.drug}</b> · submitted {fmtDate(e.createdAt, true)}</p><p className="mt-1 whitespace-pre-wrap text-sm text-ink-2">{e.question}</p>
        <ol className="mt-6 flex items-center">{STEPS.map((s, i) => (<li key={s} className="flex flex-1 items-center last:flex-none"><div className="flex flex-col items-center gap-1.5"><motion.span initial={{ scale: 0.6 }} animate={{ scale: 1, backgroundColor: i <= idx ? "var(--teal)" : "var(--surface-2)" }} transition={{ delay: i * 0.1 }} className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${i <= idx ? "text-white" : "text-ink-3"}`}>{i + 1}</motion.span><span className="hidden text-[10.5px] font-semibold text-ink-3 sm:block">{s}</span></div>{i < STEPS.length - 1 && <span className="mx-1 mb-4 h-0.5 flex-1 overflow-hidden rounded bg-surface-2 sm:mb-5"><motion.span className="block h-full bg-teal" initial={{ width: 0 }} animate={{ width: i < idx ? "100%" : "0%" }} transition={{ delay: 0.3 + i * 0.12, duration: 0.5 }} /></span>}</li>))}</ol>
      </div>

      {R && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-teal px-6 py-4 text-white"><h3 className="font-display text-xl font-extrabold">DIU response · version {R.version}</h3><p className="text-xs text-white/80">Prepared by {R.preparedByName} · Reviewed by {R.reviewerName} · Approved {fmtDate(R.approvedAt)}</p></div>
          <div className="grid gap-5 p-6 text-sm">
            {[["Question", R.question], ["Background", R.background], ["Search strategy", R.searchStrategy], ["Evidence reviewed", R.evidence], ["Findings", R.findings], ["DIU response", R.response], ["Clinical considerations", R.clinical]].filter(([, v]) => v).map(([k, v]) => <section key={k}><h4 className={`font-display text-base font-extrabold ${k === "DIU response" ? "text-primary" : ""}`}>{k}</h4><p className={`mt-1 whitespace-pre-wrap leading-relaxed ${k === "DIU response" ? "rounded-xl bg-primary-tint p-4 text-ink" : "text-ink-2"}`}>{v}</p></section>)}
            {R.references?.length > 0 && <section><h4 className="font-display text-base font-extrabold">References</h4><ol className="mt-1 list-decimal space-y-1 pl-5 text-ink-2">{R.references.map((r, i) => <li key={i}>{[r.authors, r.title, r.source, r.year].filter(Boolean).join(". ")}</li>)}</ol></section>}
            <p className="rounded-xl bg-surface-2 p-3 text-xs text-ink-2">This response is educational and supports, but does not replace, clinical judgement. It is for the named requester only.</p>
          </div>
        </motion.div>
      )}

      {e.messages.length > 0 && (
        <div className="card p-6"><h3 className="font-display text-lg font-extrabold">Messages</h3><ul className="mt-3 flex flex-col gap-3">{e.messages.map((m) => <li key={m.id} className={`max-w-[85%] rounded-2xl p-3.5 text-sm ${m.from === "diu" ? "self-start bg-primary-tint" : "self-end bg-surface-2"}`}><b className="text-xs">{m.from === "diu" ? "DIU" : "You"} · {fmtDate(m.at, true)}</b><p className="mt-1 whitespace-pre-wrap">{m.text}</p></li>)}</ul></div>
      )}
      {!["Closed"].includes(e.status) && (
        <div className="card p-6"><h3 className="font-display text-lg font-extrabold">{e.status === "Awaiting requester" ? "The DIU is waiting for your reply" : "Send a message"}</h3><Area label="" aria-label="Message" value={msg} onChange={(x) => setMsg(x.target.value)} className="mt-2" rows={3} placeholder="Add information, answer a question or ask a follow-up…" /><Button className="mt-3" size="sm" onClick={async () => { try { await api(`/api/enquiries/${e.id}/messages`, { body: { text: msg, email } }); setMsg(""); toast("Message sent"); onChange(); } catch (x) { toast((x as Error).message, "error"); } }} disabled={msg.trim().length < 2}><Send size={14} />Send</Button></div>
      )}
      {["Responded", "Closed"].includes(e.status) && !e.feedbackGiven && (
        <div className="card p-6"><h3 className="font-display text-lg font-extrabold">Was this useful?</h3>
          <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <motion.button key={n} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.85 }} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}><Star size={28} className={n <= rating ? "fill-[#f5b301] text-[#f5b301]" : "text-ink-3"} /></motion.button>)}</div>
          <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={answered} onChange={(x) => setAnswered(x.target.checked)} />My question was answered</label>
          <Area label="" aria-label="Feedback" className="mt-2" rows={2} value={fb} onChange={(x) => setFb(x.target.value)} placeholder="Optional comments" />
          <Button className="mt-3" size="sm" disabled={!rating} onClick={async () => { try { await api(`/api/enquiries/${e.id}/feedback`, { body: { rating, answered, comments: fb, email } }); toast("Thank you for your feedback"); onChange(); } catch (x) { toast((x as Error).message, "error"); } }}>Submit feedback</Button></div>
      )}
    </div>
  );
}
