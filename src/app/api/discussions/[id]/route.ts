import { route, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";

export const GET = route<{ id: string }>({}, async ({ params, user }) => {
  const d = await db.get("discussions", params.id);
  if (!d || d.status !== "visible") return fail("Not found", 404);
  const [comments, users] = await Promise.all([db.find("comments", { targetType: "discussion", targetId: d._id, status: { $in: ["visible", "hidden"] } }, { sort: { createdAt: 1 } }), db.find("users")]);
  const um = Object.fromEntries(users.map((u) => [u._id, u]));
  const shape = (c: typeof comments[number]) => ({ id: c._id, parentId: c.parentId, body: c.status === "hidden" ? null : c.body, hidden: c.status === "hidden", createdAt: c.createdAt, author: um[c.userId]?.name ?? "Member", verified: um[c.userId]?.verificationStatus === "verified", mine: user?.id === c.userId });
  const likes = await db.find("likes", { targetType: "comment" });
  return ok({
    id: d._id, title: d.title, category: d.category, body: d.body, createdAt: d.createdAt, locked: d.locked,
    author: um[d.authorId]?.name ?? "Member", verified: um[d.authorId]?.verificationStatus === "verified",
    comments: comments.map((c) => ({ ...shape(c), likes: likes.filter((l) => l.targetId === c._id).length })),
  });
});
