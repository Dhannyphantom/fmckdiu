import { z } from "zod";
import { route, body, ok, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { DISCUSSION_CATEGORIES } from "@/lib/constants";

export const GET = route({}, async ({ req }) => {
  const cat = req.nextUrl.searchParams.get("category");
  const rows = await db.find("discussions", { status: "visible", ...(cat ? { category: cat } : {}) });
  const users = await db.find("users");
  const um = Object.fromEntries(users.map((u) => [u._id, u]));
  const counts = await Promise.all(rows.map((r) => db.count("comments", { targetType: "discussion", targetId: r._id, status: "visible" })));
  return ok(rows.map((r, i) => ({
    id: r._id, title: r.title, category: r.category, body: String(r.body).slice(0, 220), createdAt: r.createdAt, pinned: r.pinned, locked: r.locked,
    author: um[r.authorId]?.name ?? "Member", verified: um[r.authorId]?.verificationStatus === "verified", replies: counts[i],
  })).sort((a, b) => Number(b.pinned) - Number(a.pinned) || +new Date(b.createdAt) - +new Date(a.createdAt)));
});

export const POST = route({ auth: true, limit: { key: "disc", max: 6, windowMs: 3_600_000 } }, async ({ req, user }) => {
  const d = await body(req, z.object({ title: z.string().min(6).max(160), category: z.string().refine((c) => DISCUSSION_CATEGORIES.includes(c)), body: z.string().min(20).max(5000) }));
  const r = await db.insert("discussions", { title: clean(d.title), category: d.category, body: clean(d.body), authorId: user.id, status: "visible", locked: false, pinned: false });
  return ok({ id: r._id }, 201);
});
