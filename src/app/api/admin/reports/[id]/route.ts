import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";

/** Moderation never edits user text; it hides/restores/removes/locks and always logs a reason. */
export const POST = route<{ id: string }>({ perm: "community:moderate" }, async ({ req, params, user }) => {
  const d = await body(req, z.object({ action: z.enum(["dismiss", "hide", "restore", "remove", "lock", "unlock", "warn", "suspend"]), reason: z.string().min(3).max(400) }));
  const r = await db.get("reports", params.id);
  if (!r) return fail("Not found", 404);
  const col = r.targetType === "comment" ? "comments" : r.targetType === "discussion" ? "discussions" : null;
  const target = col ? await db.get(col, r.targetId) : null;
  const authorId = target?.userId ?? target?.authorId;
  if (col && target) {
    if (d.action === "hide") await db.update(col, target._id, { status: "hidden" });
    if (d.action === "restore") await db.update(col, target._id, { status: "visible" });
    if (d.action === "remove") await db.update(col, target._id, { status: "removed" });
    if (d.action === "lock") await db.update(col, target._id, { locked: true });
    if (d.action === "unlock") await db.update(col, target._id, { locked: false });
  }
  if (d.action === "suspend" && authorId) await db.update("users", authorId, { status: "suspended" });
  if (["warn", "suspend", "hide", "remove"].includes(d.action) && authorId)
    await db.insert("notifications", { userId: authorId, type: "moderation", title: "A moderation decision on your contribution", body: `Action: ${d.action}. Reason: ${clean(d.reason)}. You may appeal via the Contact page.`, link: "/contact", readAt: null });
  await db.update("reports", r._id, { status: d.action === "dismiss" ? "dismissed" : "actioned", resolution: d.action, resolutionReason: clean(d.reason), resolvedBy: user.name, resolvedAt: new Date().toISOString() });
  await db.insert("moderationLog", { moderatorId: user.id, moderator: user.name, action: d.action, targetType: r.targetType, targetId: r.targetId, reportId: r._id, reason: clean(d.reason), timestamp: new Date().toISOString() });
  await audit(user.id, `moderation.${d.action}`, r.targetType, r.targetId);
  return ok();
});
