import { z } from "zod";
import { route, body, ok } from "@/lib/api";
import { db } from "@/lib/db";

const schema = z.object({ kind: z.enum(["like", "bookmark"]), targetType: z.enum(["publication", "comment", "discussion", "drug"]), targetId: z.string() });

/** Toggle. Unique per user+target. */
export const POST = route({ auth: true, limit: { key: "inter", max: 120, windowMs: 600_000 } }, async ({ req, user }) => {
  const d = await body(req, schema);
  const col = d.kind === "like" ? "likes" : "bookmarks";
  const ex = await db.findOne(col, { userId: user.id, targetType: d.targetType, targetId: d.targetId });
  if (ex) await db.remove(col, ex._id); else await db.insert(col, { userId: user.id, targetType: d.targetType, targetId: d.targetId });
  return ok({ active: !ex, count: await db.count(col, { targetType: d.targetType, targetId: d.targetId }) });
});

export const GET = route({}, async ({ req, user }) => {
  const sp = req.nextUrl.searchParams;
  const f = { targetType: sp.get("targetType") ?? "", targetId: sp.get("targetId") ?? "" };
  const [likes, bm, myL, myB] = await Promise.all([
    db.count("likes", f), db.count("bookmarks", f),
    user ? db.findOne("likes", { ...f, userId: user.id }) : null, user ? db.findOne("bookmarks", { ...f, userId: user.id }) : null,
  ]);
  return ok({ likes, bookmarks: bm, liked: !!myL, bookmarked: !!myB });
});
