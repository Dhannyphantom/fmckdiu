import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { canSeeEnquiry } from "@/lib/enquiry-access";
import { logActivity, moveStatus, notifyRequester } from "@/lib/enquiry";
import { STATUSES, type Status } from "@/lib/constants";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";

type Err = Error & { code?: number };

export const POST = route<{ id: string; action: string }>({ perm: "enquiry:view" }, async ({ req, params, user }) => {
  let e = await db.get("enquiries", params.id);
  if (!e || !canSeeEnquiry(user, e)) return fail("Not found", 404);
  const need = (p: Parameters<typeof can>[1]) => (can(user.roles, p) ? null : fail("You do not have permission to do this", 403));
  const actor = { id: user.id, name: user.name };

  try {
    switch (params.action) {
      case "status": {
        const d = await body(req, z.object({ to: z.enum(STATUSES), reason: z.string().max(500).optional().default("") }));
        const to = d.to as Status;
        const researchStep = ["In research", "Draft response"].includes(to);
        const deny = researchStep && can(user.roles, "enquiry:research") ? null : need("enquiry:triage");
        if (deny) return deny;
        if (["Approved", "Responded", "Under review"].includes(to)) return fail("Use the review and delivery actions for this step", 400);
        e = await moveStatus(e, to, user, clean(d.reason));
        return ok(e);
      }
      case "assign": {
        const deny = need("enquiry:assign"); if (deny) return deny;
        const d = await body(req, z.object({ staffIds: z.array(z.string()).min(1).max(5), dueAt: z.string().optional(), notes: z.string().max(400).optional().default("") }));
        const staff = await db.find("users", { _id: { $in: d.staffIds } });
        if (!staff.length) return fail("Choose valid staff", 422);
        let cur = (await db.update("enquiries", e._id, { assignedTo: staff.map((s) => s._id), dueAt: d.dueAt || null }))!;
        await logActivity(e._id, actor, "assigned", `${staff.map((s) => s.name).join(", ")}${d.notes ? ` – ${clean(d.notes)}` : ""}`);
        if (["Pending review", "Reopened"].includes(cur.status)) cur = await moveStatus(cur, "Assigned", user, "Assigned");
        for (const s of staff) await db.insert("notifications", { userId: s._id, type: "assignment", title: "New enquiry assigned", body: `Enquiry ${e.reference} has been assigned to you.`, link: `/admin/enquiries/${e._id}`, readAt: null });
        return ok(cur);
      }
      case "clarification": {
        const deny = need("enquiry:triage"); if (deny) return deny;
        const d = await body(req, z.object({ text: z.string().min(5).max(2000) }));
        const msg = { id: crypto.randomUUID(), from: "diu", text: clean(d.text), at: new Date().toISOString(), by: user.name };
        let cur = (await db.update("enquiries", e._id, { messages: [...(e.messages ?? []), msg] }))!;
        if (cur.status !== "Awaiting requester") cur = await moveStatus(cur, "Awaiting requester", user, "Clarification requested");
        await logActivity(e._id, actor, "clarification", "Clarification requested");
        await notifyRequester(cur, "clarification", `More information needed for ${e.reference}`, `The Drug Information Unit needs a little more information to answer enquiry ${e.reference}.`);
        return ok(cur);
      }
      case "note": {
        const d = await body(req, z.object({ text: z.string().min(1).max(2000) }));
        const note = { id: crypto.randomUUID(), by: user.name, byId: user.id, text: clean(d.text), at: new Date().toISOString() };
        const cur = await db.update("enquiries", e._id, { notes: [...(e.notes ?? []), note] });
        await logActivity(e._id, actor, "note", "Internal note added");
        return ok(cur);
      }
      case "flag": {
        const deny = need("enquiry:triage"); if (deny) return deny;
        const d = await body(req, z.object({ flagged: z.boolean(), reason: z.string().max(300).optional().default("") }));
        if (d.flagged && !d.reason.trim()) return fail("Please record the reason for flagging", 422);
        const cur = await db.update("enquiries", e._id, { flagged: d.flagged, flagReason: clean(d.reason) });
        await logActivity(e._id, actor, d.flagged ? "flagged" : "unflagged", clean(d.reason));
        return ok(cur);
      }
      case "close": {
        const deny = need("enquiry:deliver"); if (deny) return deny;
        return ok(await moveStatus(e, "Closed", user, "Closed"));
      }
      case "reopen": {
        const deny = need("enquiry:triage"); if (deny) return deny;
        const d = await body(req, z.object({ reason: z.string().min(3).max(400) }));
        return ok(await moveStatus(e, "Reopened", user, clean(d.reason)));
      }
      case "responses": {
        const deny = need("enquiry:research"); if (deny) return deny;
        if (!["In research", "Draft response", "Reopened"].includes(e.status)) return fail("Move the enquiry to \"In research\" before drafting", 409);
        const existing = await db.find("enquiryResponses", { enquiryId: e._id }, { sort: { version: -1 } });
        if (existing[0] && !existing[0].locked && existing[0].approvalState !== "delivered") return ok(existing[0]);
        const r = await db.insert("enquiryResponses", {
          enquiryId: e._id, version: (existing[0]?.version ?? 0) + 1, questionSummary: e.question, background: "", searchStrategy: "", evidence: "",
          findings: "", response: "", clinical: "", references: [], preparedBy: user.id, preparedByName: user.name, approvalState: "draft", locked: false,
        });
        await db.update("enquiries", e._id, { responseId: r._id });
        if (e.status === "In research") await moveStatus(e, "Draft response", user, "Draft started");
        await logActivity(e._id, actor, "response", `Draft v${r.version} created`);
        return ok(r, 201);
      }
      default:
        return fail("Unknown action", 404);
    }
  } catch (err) {
    const c = (err as Err).code;
    if (c) return fail((err as Err).message, c);
    throw err;
  } finally {
    await audit(user.id, `enquiry.${params.action}`, "enquiry", params.id);
  }
});
