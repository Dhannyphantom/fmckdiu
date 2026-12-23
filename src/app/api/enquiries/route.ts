import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { makeReference, logActivity, notifyRequester } from "@/lib/enquiry";
import { REQUESTER_CATEGORIES } from "@/lib/constants";
import { audit } from "@/lib/audit";

const schema = z.object({
  idempotencyKey: z.string().min(8).max(80),
  requester: z.object({
    name: z.string().min(2).max(100), email: z.string().email(), phone: z.string().max(30).optional().default(""),
    institution: z.string().max(160).optional().default(""), department: z.string().max(120).optional().default(""),
    designation: z.string().max(80).optional().default(""), category: z.enum(REQUESTER_CATEGORIES),
  }),
  purposes: z.array(z.string()).min(1, "Choose at least one purpose").max(12),
  types: z.array(z.string()).min(1, "Choose at least one enquiry type").max(16),
  drugs: z.array(z.object({ name: z.string().min(1).max(120), strength: z.string().max(60).optional().default(""), form: z.string().max(60).optional().default("") })).min(1).max(6),
  question: z.string().min(15, "Please describe your question in a little more detail").max(4000),
  background: z.string().max(3000).optional().default(""),
  patient: z.object({
    age: z.string().max(20).optional().default(""), sex: z.string().max(20).optional().default(""), weight: z.string().max(20).optional().default(""),
    pregnancy: z.string().max(40).optional().default(""), diagnosis: z.string().max(300).optional().default(""),
    medicines: z.string().max(500).optional().default(""), allergies: z.string().max(300).optional().default(""),
    labs: z.string().max(400).optional().default(""), organ: z.string().max(300).optional().default(""),
  }).optional(),
  urgency: z.enum(["emergency", "urgent", "routine", "academic"]),
  notifyBy: z.enum(["email", "inapp", "both"]).default("both"),
  deadline: z.string().max(40).optional().default(""),
  attachmentNotes: z.string().max(300).optional().default(""),
  consent: z.object({ privacy: z.literal(true), accuracy: z.literal(true), notifications: z.boolean() }),
});

function deepClean<T>(v: T): T {
  if (typeof v === "string") return clean(v) as T;
  if (Array.isArray(v)) return v.map(deepClean) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepClean(x)])) as T;
  return v;
}

export const POST = route({ limit: { key: "enquiry", max: 8, windowMs: 3_600_000 } }, async ({ req }) => {
  const d = deepClean(await body(req, schema));
  const user = await getUser();
  const settings = await getSettings();
  if (!user && !settings.allowGuestEnquiries) return fail("Please sign in to submit an enquiry", 401);
  // duplicate-submission protection
  const dup = await db.findOne("enquiries", { idempotencyKey: d.idempotencyKey });
  if (dup) return ok({ reference: dup.reference, id: dup._id, duplicate: true });

  const reference = await makeReference();
  const e = await db.insert("enquiries", {
    reference, idempotencyKey: d.idempotencyKey, status: "Submitted", requesterId: user?.id ?? null,
    requester: d.requester, purposes: d.purposes, types: d.types, drugs: d.drugs, drug: d.drugs.map((x) => x.name).join(", "),
    question: d.question, background: d.background, patient: d.patient, urgency: d.urgency, notifyBy: d.notifyBy, deadline: d.deadline,
    attachmentNotes: d.attachmentNotes, consent: d.consent, assignedTo: [], messages: [], notes: [], flagged: d.urgency === "emergency", flagReason: d.urgency === "emergency" ? "Requester selected immediate concern" : "",
  });
  await logActivity(e._id, user ? { id: user.id, name: user.name } : null, "created", "Enquiry submitted");
  await audit(user?.id ?? null, "enquiry.create", "enquiry", e._id, { reference });
  // No clinical detail in the notification
  await notifyRequester(e, "enquiry_received", `We received your enquiry ${reference}`, `Your enquiry ${reference} has been received by the Drug Information Unit and is awaiting triage. Keep this reference to track progress.`);
  return ok({ reference, id: e._id }, 201);
});
