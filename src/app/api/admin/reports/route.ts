import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
export const GET = route({ perm: "community:moderate" }, async () => {
  const [reports, comments, discs, users] = await Promise.all([db.find("reports", {}, { sort: { createdAt: -1 } }), db.find("comments"), db.find("discussions"), db.find("users")]);
  const cm = Object.fromEntries(comments.map((c) => [c._id, c])), dm = Object.fromEntries(discs.map((d) => [d._id, d])), um = Object.fromEntries(users.map((u) => [u._id, u]));
  return ok(reports.map((r) => {
    const t = r.targetType === "comment" ? cm[r.targetId] : r.targetType === "discussion" ? dm[r.targetId] : null;
    return { ...r, reporter: um[r.reporterId]?.name, content: t ? (t.body ?? t.title) : "(removed)", contentStatus: t?.status, authorId: t?.userId ?? t?.authorId, authorName: um[t?.userId ?? t?.authorId]?.name };
  }));
});
