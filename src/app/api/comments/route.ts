import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";

export const GET = route({}, async ({ req }) => {
  const sp = req.nextUrl.searchParams;
  const rows = await db.find("comments", { targetType: sp.get("targetType") ?? "publication", targetId: sp.get("targetId") ?? "-", status: "visible" }, { sort: { createdAt: 1 } });
  const users = await db.find("users");
  const um = Object.fromEntries(users.map((u) => [u._id, u]));
  return ok(rows.map((c) => ({ id: c._id, parentId: c.parentId, body: c.body, createdAt: c.createdAt, author: um[c.userId]?.name ?? "Member", verified: um[c.userId]?.verificationStatus === "verified" })));
});

export const POST = route({ auth: true, limit: { key: "comment", max: 20, windowMs: 3_600_000 } }, async ({ req, user }) => {
  const d = await body(req, z.object({ targetType: z.enum(["publication", "discussion"]), targetId: z.string(), parentId: z.string().nullable().optional(), body: z.string().min(2).max(2500) }));
  const target = await db.get(d.targetType === "publication" ? "publications" : "discussions", d.targetId);
  if (!target) return fail("Not found", 404);
  if (target.locked) return fail("This discussion is locked", 403);
  const c = await db.insert("comments", { targetType: d.targetType, targetId: d.targetId, parentId: d.parentId ?? null, body: clean(d.body), userId: user.id, status: "visible" });
  return ok({ id: c._id }, 201);
});
