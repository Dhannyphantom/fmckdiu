import { db, type Doc } from "./db";
import { getSettings } from "./settings";
import { STATUSES, TRANSITIONS, type Status } from "./constants";
import { notify } from "./notify";
import { audit } from "./audit";
import type { SessionUser } from "./auth";

export async function makeReference() {
  const s = await getSettings();
  const y = new Date().getFullYear();
  const n = await db.nextSeq(`enquiry-${y}`);
  return s.referenceFormat
    .replace("{YYYY}", String(y))
    .replace(/\{SEQ(\d)\}/, (_, d) => String(n).padStart(Number(d), "0"))
    .replace("{SEQ}", String(n));
}

export async function logActivity(
  enquiryId: string, actor: { id?: string; name: string } | null, action: string, note = "", prev?: string, next?: string,
) {
  await db.insert("enquiryActivities", {
    enquiryId, actorId: actor?.id ?? null, actorName: actor?.name ?? "System", action, note, previous: prev, next, timestamp: new Date().toISOString(),
  });
}

export async function moveStatus(e: Doc, to: Status, actor: SessionUser | null, reason = "") {
  const from = e.status as Status;
  if (!STATUSES.includes(to)) throw new Error("Unknown status");
  if (from !== to && !TRANSITIONS[from]?.includes(to)) {
    const err = new Error(`Cannot move from "${from}" to "${to}"`);
    (err as Error & { code?: number }).code = 409;
    throw err;
  }
  if ((to === "Declined/referred" || to === "Reopened") && !reason.trim()) {
    const err = new Error("A reason is required for this status");
    (err as Error & { code?: number }).code = 422;
    throw err;
  }
  const patch: Record<string, unknown> = { status: to };
  if (to === "Closed") patch.closedAt = new Date().toISOString();
  const u = await db.update("enquiries", e._id, patch);
  await logActivity(e._id, actor ? { id: actor.id, name: actor.name } : null, "status", reason, from, to);
  await audit(actor?.id ?? null, "enquiry.status", "enquiry", e._id, { from, to, reason });
  return u!;
}

/** What the requester may see: never internal notes, workflow or staff discussion. */
export async function requesterView(e: Doc) {
  const resp = e.responseId ? await db.get("enquiryResponses", e.responseId) : null;
  const delivered = resp && resp.approvalState === "delivered" ? resp : null;
  const publicStatus = ["Under review", "Approved", "Draft response", "In research"].includes(e.status)
    ? "In progress" : e.status === "Assigned" ? "Assigned" : e.status;
  const fb = await db.findOne("feedback", { enquiryId: e._id });
  return {
    id: e._id, reference: e.reference, status: publicStatus, urgency: e.urgency, drug: e.drug, question: e.question,
    createdAt: e.createdAt, updatedAt: e.updatedAt, messages: e.messages ?? [], feedbackGiven: !!fb,
    response: delivered && {
      question: delivered.questionSummary, background: delivered.background, searchStrategy: delivered.searchStrategy,
      evidence: delivered.evidence, findings: delivered.findings, response: delivered.response, clinical: delivered.clinical,
      references: delivered.references, preparedByName: delivered.preparedByName, reviewerName: delivered.reviewerName,
      approvedAt: delivered.approvedAt, deliveredAt: delivered.deliveredAt, version: delivered.version,
    },
  };
}

export async function notifyRequester(e: Doc, type: string, title: string, body: string) {
  await notify({ userId: e.requesterId, email: e.requester?.email, type, title, body, link: e.requesterId ? `/account/enquiries/${e._id}` : `/track-request?ref=${encodeURIComponent(e.reference)}` });
}
