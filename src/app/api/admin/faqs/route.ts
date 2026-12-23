import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
const s = z.object({ id: z.string().optional(), question: z.string().min(5).max(200), answer: z.string().min(5).max(2000), topic: z.string().max(60).default("General"), published: z.boolean().default(true) });
export const GET = route({ perm: "content:write" }, async () => ok(await db.find("faqs", {}, { sort: { createdAt: 1 } })));
export const POST = route({ perm: "content:write" }, async ({ req, user }) => {
  const d = await body(req, s);
  const data = { question: clean(d.question), answer: clean(d.answer), topic: clean(d.topic), published: d.published, reviewer: user.name, reviewDate: new Date().toISOString().slice(0, 10) };
  return ok(d.id ? await db.update("faqs", d.id, data) : await db.insert("faqs", data), d.id ? 200 : 201);
});
export const DELETE = route({ perm: "content:publish" }, async ({ req }) => { const id = req.nextUrl.searchParams.get("id"); if (!id) return fail("id required"); await db.remove("faqs", id); return ok(); });
