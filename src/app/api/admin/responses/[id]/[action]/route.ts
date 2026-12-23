import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { logActivity, moveStatus, notifyRequester } from "@/lib/enquiry";
import { audit } from "@/lib/audit";

export const POST = route<{ id: string; action: string }>({ perm: "enquiry:view" }, async ({ req, params, user }) => {
  const r = await db.get("enquiryResponses", params.id);
  const e = r && (await db.get("enquiries", r.enquiryId));
  if (!r || !e) return fail("Not found", 404);
  const actor = { id: user.id, name: user.name };
  const at = new Date().toISOString();

  switch (params.action) {
    case "submit-review": {
      if (!can(user.roles, "enquiry:research") || r.preparedBy !== user.id) return fail("Only the preparing pharmacist can submit for review", 403);
      if (!["draft", "revision"].includes(r.approvalState)) return fail("Already submitted", 409);
      if (!r.response?.trim() || !r.searchStrategy?.trim() || !(r.references?.length)) return fail("Add the search strategy, a response and at least one reference before submitting", 422);
      await db.update("enquiryResponses", r._id, { approvalState: "in-review", submittedAt: at });
      if (e.status === "Draft response") await moveStatus(e, "Under review", user, "Submitted for review");
      await logActivity(e._id, actor, "response", `v${r.version} submitted for review`);
      break;
    }
    case "approve":
    case "reject": {
      if (!can(user.roles, "enquiry:review")) return fail("You do not have permission to do this", 403);
      if (r.preparedBy === user.id) return fail("You cannot review a response you prepared. An independent reviewer is required.", 403);
      if (r.approvalState !== "in-review") return fail("This response is not awaiting review", 409);
      if (params.action === "approve") {
        await db.update("enquiryResponses", r._id, { approvalState: "approved", reviewerId: user.id, reviewerName: user.name, approvedAt: at, locked: true });
        await moveStatus(e, "Approved", user, "Response approved");
        await logActivity(e._id, actor, "response", `v${r.version} approved`);
      } else {
        const d = await body(req, z.object({ comments: z.string().min(3).max(1500) }));
        await db.update("enquiryResponses", r._id, { approvalState: "revision", reviewComments: [...(r.reviewComments ?? []), { by: user.name, text: clean(d.comments), at }] });
        await moveStatus(e, "Draft response", user, "Revision requested");
        await logActivity(e._id, actor, "response", `v${r.version} returned: ${clean(d.comments)}`);
      }
      break;
    }
    case "deliver": {
      if (!can(user.roles, "enquiry:deliver")) return fail("You do not have permission to do this", 403);
      if (r.approvalState !== "approved") return fail("Only approved responses can be delivered", 409);
      await db.update("enquiryResponses", r._id, { approvalState: "delivered", deliveredAt: at });
      const cur = await moveStatus(e, "Responded", user, "Response delivered");
      await logActivity(e._id, actor, "delivered", `v${r.version} delivered`);
      await notifyRequester(cur, "response_ready", `A response is ready for ${e.reference}`, `Your response for enquiry ${e.reference} is ready. Sign in or use the tracking page to view it securely.`);
      break;
    }
    default:
      return fail("Unknown action", 404);
  }
  await audit(user.id, `response.${params.action}`, "response", r._id);
  return ok(await db.get("enquiryResponses", r._id));
});
