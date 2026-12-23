import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export const POST = route<{ id: string; action: string }>({ perm: "content:write" }, async ({ req, params, user }) => {
  const p = await db.get("publications", params.id);
  if (!p) return fail("Not found", 404);
  const at = new Date().toISOString();
  const hist = (action: string, note = "") => [{ at, action, by: user.name, note }, ...(p.history ?? [])].slice(0, 50);
  const isBulletin = p.type === "bulletin";
  const canApprove = can(user.roles, "bulletin:approve") || (!isBulletin && can(user.roles, "content:publish"));
  let patch: Record<string, unknown> | null = null;

  switch (params.action) {
    case "submit-review":
      if (!["draft", "revision-requested"].includes(p.status)) return fail("Only drafts can be submitted", 409);
      if (!p.summary || (!p.body && !["infographic", "video", "resource"].includes(p.type))) return fail("Add a summary and content before submitting", 422);
      patch = { status: "in-review", history: hist("submitted for review") };
      break;
    case "request-revision": {
      if (!canApprove) return fail("Reviewer permission required", 403);
      const d = await body(req, z.object({ comments: z.string().min(3).max(1000) }));
      patch = { status: "revision-requested", reviewComments: [...(p.reviewComments ?? []), { by: user.name, text: clean(d.comments), at }], history: hist("revision requested", clean(d.comments)) };
      break;
    }
    case "approve":
      if (p.status !== "in-review") return fail("Not awaiting review", 409);
      if (!canApprove) return fail("Reviewer permission required", 403);
      if (p.authorId === user.id) return fail("Independent review required: you cannot approve your own content", 403);
      patch = { status: "approved", reviewer: user.name, reviewerId: user.id, history: hist("approved") };
      break;
    case "schedule": {
      if (!can(user.roles, "content:publish")) return fail("Publish permission required", 403);
      if (p.status !== "approved") return fail("Approve the content first", 409);
      const d = await body(req, z.object({ at: z.string().min(10) }));
      if (new Date(d.at).getTime() <= Date.now()) return fail("Choose a future date and time", 422);
      patch = { status: "scheduled", scheduledAt: new Date(d.at).toISOString(), history: hist("scheduled", d.at) };
      break;
    }
    case "publish":
      if (!can(user.roles, "content:publish")) return fail("Publish permission required", 403);
      if (!["approved", "scheduled"].includes(p.status)) return fail("Content must be approved before publishing", 409);
      patch = { status: "published", publishedAt: at, scheduledAt: null, lastReviewed: at.slice(0, 10), history: hist("published") };
      break;
    case "unschedule":
      patch = { status: "approved", scheduledAt: null, history: hist("unscheduled") };
      break;
    case "archive":
    case "withdraw": {
      if (!can(user.roles, "content:publish")) return fail("Publish permission required", 403);
      const d = await body(req, z.object({ reason: z.string().min(3).max(300) }));
      patch = { status: params.action === "archive" ? "archived" : "withdrawn", ...(isBulletin ? { bulletinStatus: "withdrawn" } : {}), history: hist(params.action, clean(d.reason)) };
      break;
    }
    case "delete":
      if (!can(user.roles, "content:publish") || !["draft", "archived", "withdrawn"].includes(p.status)) return fail("Only drafts or archived items can be deleted", 409);
      await db.remove("publications", p._id);
      await audit(user.id, "publication.delete", "publication", p._id);
      return ok();
    default:
      return fail("Unknown action", 404);
  }
  await audit(user.id, `publication.${params.action}`, "publication", p._id);
  return ok(await db.update("publications", p._id, patch!));
});
