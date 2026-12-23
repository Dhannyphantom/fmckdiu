import { CheckCircle2, Clock, AlertTriangle, CircleDot, XCircle, Search, FileEdit, Eye, Send, Lock, RotateCcw, UserCheck } from "lucide-react";

/** Colour is never the only signal: every status carries an icon and text. */
const MAP: Record<string, { icon: React.ElementType; tone: string }> = {
  Submitted: { icon: CircleDot, tone: "info" }, "Pending review": { icon: Clock, tone: "warn" }, "Awaiting requester": { icon: Clock, tone: "warn" },
  Assigned: { icon: UserCheck, tone: "info" }, "In research": { icon: Search, tone: "info" }, "Draft response": { icon: FileEdit, tone: "info" },
  "Under review": { icon: Eye, tone: "warn" }, Approved: { icon: CheckCircle2, tone: "ok" }, Responded: { icon: Send, tone: "ok" }, Closed: { icon: Lock, tone: "muted" },
  Reopened: { icon: RotateCcw, tone: "warn" }, "Declined/referred": { icon: XCircle, tone: "bad" }, "In progress": { icon: Search, tone: "info" },
  draft: { icon: FileEdit, tone: "muted" }, "in-review": { icon: Eye, tone: "warn" }, "revision-requested": { icon: RotateCcw, tone: "warn" }, approved: { icon: CheckCircle2, tone: "ok" },
  scheduled: { icon: Clock, tone: "info" }, published: { icon: Send, tone: "ok" }, archived: { icon: Lock, tone: "muted" }, withdrawn: { icon: XCircle, tone: "bad" },
  active: { icon: CheckCircle2, tone: "ok" }, suspended: { icon: XCircle, tone: "bad" }, deactivated: { icon: Lock, tone: "muted" }, verified: { icon: CheckCircle2, tone: "ok" },
  pending: { icon: Clock, tone: "warn" }, unverified: { icon: CircleDot, tone: "muted" }, open: { icon: AlertTriangle, tone: "warn" }, actioned: { icon: CheckCircle2, tone: "ok" }, dismissed: { icon: Lock, tone: "muted" },
  high: { icon: AlertTriangle, tone: "bad" }, moderate: { icon: AlertTriangle, tone: "warn" }, low: { icon: CircleDot, tone: "info" },
  emergency: { icon: AlertTriangle, tone: "bad" }, urgent: { icon: AlertTriangle, tone: "warn" }, routine: { icon: Clock, tone: "info" }, academic: { icon: CircleDot, tone: "muted" },
  sent: { icon: CheckCircle2, tone: "ok" }, logged: { icon: CircleDot, tone: "muted" }, failed: { icon: XCircle, tone: "bad" },
};
const TONES: Record<string, string> = {
  ok: "bg-[var(--ok-tint)] text-ok", warn: "bg-[var(--warn-tint)] text-warn", bad: "bg-[var(--bad-tint)] text-bad", info: "bg-primary-tint text-primary", muted: "bg-surface-2 text-ink-2",
};
export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const m = MAP[status] ?? { icon: CircleDot, tone: "muted" };
  const I = m.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold ${TONES[m.tone]}`}>
      <I size={13} aria-hidden />{label ?? status.replace(/-/g, " ")}
    </span>
  );
}
