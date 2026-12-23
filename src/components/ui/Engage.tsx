"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Bookmark, Share2, Flag, MessageCircle, CornerDownRight } from "lucide-react";
import { api, useFetch } from "@/lib/client";
import { useToast, useTransitionNav } from "@/components/motion/Providers";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Select, Area } from "./Field";
import { ago } from "@/lib/format";
import { BadgeCheck } from "lucide-react";

export function Actions({ targetType, targetId, signedIn, title }: { targetType: string; targetId: string; signedIn: boolean; title: string }) {
  const toast = useToast(); const go = useTransitionNav();
  const [s, setS] = useState({ likes: 0, bookmarks: 0, liked: false, bookmarked: false });
  useEffect(() => { api<typeof s>(`/api/interactions?targetType=${targetType}&targetId=${targetId}`).then(setS).catch(() => {}); }, [targetType, targetId]);
  async function toggle(kind: "like" | "bookmark") {
    if (!signedIn) { toast("Sign in to save or like content", "info"); go("/login"); return; }
    const r = await api<{ active: boolean; count: number }>("/api/interactions", { body: { kind, targetType, targetId } });
    setS((x) => kind === "like" ? { ...x, liked: r.active, likes: r.count } : { ...x, bookmarked: r.active, bookmarks: r.count });
  }
  async function share() {
    const url = window.location.href;
    try { if (navigator.share) await navigator.share({ title, url }); else { await navigator.clipboard.writeText(url); toast("Link copied"); } } catch {}
  }
  const B = "flex items-center gap-2 rounded-full border bg-surface px-4 py-2 text-[13px] font-semibold transition-colors hover:bg-surface-2";
  return (
    <div className="flex flex-wrap gap-2.5">
      <motion.button whileTap={{ scale: 0.9 }} onClick={() => toggle("like")} aria-pressed={s.liked} className={B}><motion.span animate={s.liked ? { scale: [1, 1.5, 1] } : {}}><Heart size={16} className={s.liked ? "fill-bad text-bad" : ""} /></motion.span>{s.likes}</motion.button>
      <motion.button whileTap={{ scale: 0.9 }} onClick={() => toggle("bookmark")} aria-pressed={s.bookmarked} className={B}><Bookmark size={16} className={s.bookmarked ? "fill-primary text-primary" : ""} />{s.bookmarked ? "Saved" : "Save"}</motion.button>
      <motion.button whileTap={{ scale: 0.9 }} onClick={share} className={B}><Share2 size={16} />Share</motion.button>
    </div>
  );
}

type C = { id: string; parentId: string | null; body: string | null; hidden?: boolean; createdAt: string; author: string; verified: boolean; mine?: boolean };

export function Comments({ targetType, targetId, signedIn, locked, preloaded }: { targetType: "publication" | "discussion"; targetId: string; signedIn: boolean; locked?: boolean; preloaded?: C[] }) {
  const toast = useToast();
  const { data, reload } = useFetch<C[]>(preloaded ? null : `/api/comments?targetType=${targetType}&targetId=${targetId}`);
  const [local, setLocal] = useState(preloaded);
  const list = (preloaded ? local : data) ?? [];
  const [text, setText] = useState(""); const [reply, setReply] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<string | null>(null); const [reason, setReason] = useState("misinformation"); const [det, setDet] = useState("");
  async function post(parentId: string | null) {
    setBusy(true);
    try { await api("/api/comments", { body: { targetType, targetId, parentId, body: text } }); setText(""); setReply(null); toast("Comment posted");
      if (preloaded) { const d = await api<{ comments: C[] }>(`/api/discussions/${targetId}`); setLocal(d.comments); } else reload(); }
    catch (e) { toast((e as Error).message, "error"); }
    setBusy(false);
  }
  const roots = list.filter((c) => !c.parentId);
  const Node = ({ c, depth }: { c: C; depth: number }) => (
    <motion.li layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={depth ? "ml-5 border-l-2 border-line pl-4" : ""}>
      <div className="rounded-2xl bg-surface-2 p-4">
        <p className="flex items-center gap-2 text-[13px] font-bold">{c.author}{c.verified && <span className="flex items-center gap-1 rounded-full bg-primary-tint px-2 py-0.5 text-[10.5px] text-primary"><BadgeCheck size={12} />Verified professional</span>}<span className="font-normal text-ink-3">{ago(c.createdAt)}</span></p>
        <p className="mt-1.5 whitespace-pre-wrap text-sm text-ink-2">{c.hidden ? <em>This comment was hidden by a moderator.</em> : c.body}</p>
        <div className="mt-2 flex gap-4 text-xs font-semibold text-ink-3">
          {signedIn && !locked && depth < 2 && <button onClick={() => setReply(reply === c.id ? null : c.id)} className="flex items-center gap-1 hover:text-primary"><CornerDownRight size={12} />Reply</button>}
          {signedIn && !c.mine && <button onClick={() => setReport(c.id)} className="flex items-center gap-1 hover:text-bad"><Flag size={12} />Report</button>}
        </div>
      </div>
      <AnimatePresence>{reply === c.id && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="mt-2"><textarea className="input" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a reply…" /><Button size="sm" className="mt-2" loading={busy} onClick={() => post(c.id)}>Post reply</Button></div></motion.div>}</AnimatePresence>
      <ul className="mt-2 flex flex-col gap-2">{list.filter((x) => x.parentId === c.id).map((x) => <Node key={x.id} c={x} depth={depth + 1} />)}</ul>
    </motion.li>
  );
  return (
    <section aria-label="Comments">
      <h2 className="mb-4 flex items-center gap-2 font-display text-2xl font-extrabold"><MessageCircle size={22} />{list.length} {list.length === 1 ? "comment" : "comments"}</h2>
      <p className="mb-4 rounded-xl bg-warn-tint px-4 py-2.5 text-xs text-warn" style={{ background: "var(--warn-tint)" }}>Comments are user-generated and are not official DIU positions. Never post patient-identifiable information or individual medical advice.</p>
      {locked ? <p className="mb-4 text-sm text-ink-2">This discussion is locked.</p> : signedIn ? (
        <div className="mb-6"><textarea className="input" rows={3} value={reply ? "" : text} onChange={(e) => { setReply(null); setText(e.target.value); }} placeholder="Add to the discussion…" /><Button className="mt-2" size="sm" loading={busy} onClick={() => post(null)} disabled={text.trim().length < 2}>Post comment</Button></div>
      ) : <p className="mb-6 text-sm text-ink-2"><a className="font-semibold text-primary underline" href="/login">Sign in</a> to join the discussion.</p>}
      <ul className="flex flex-col gap-3"><AnimatePresence>{roots.map((c) => <Node key={c.id} c={c} depth={0} />)}</AnimatePresence></ul>
      <Modal open={!!report} onClose={() => setReport(null)} title="Report this contribution">
        <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} options={[{ value: "misinformation", label: "Misinformation" }, { value: "harassment", label: "Harassment" }, { value: "spam", label: "Spam" }, { value: "patient-information", label: "Patient-identifiable information" }, { value: "unsafe-advice", label: "Unsafe medical advice" }, { value: "other", label: "Other" }]} />
        <Area label="Details (optional)" value={det} onChange={(e) => setDet(e.target.value)} className="mt-3" />
        <Button className="mt-4" onClick={async () => { try { await api("/api/reports", { body: { targetType: "comment", targetId: report, reason, details: det } }); toast("Report sent to the moderators"); setReport(null); } catch (e) { toast((e as Error).message, "error"); } }}>Send report</Button>
      </Modal>
    </section>
  );
}
