import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
const lines = z.array(z.string().max(300)).max(30).default([]);
const s = z.object({
  id: z.string().optional(), slug: z.string().regex(/^[a-z0-9-]+$/), genericName: z.string().min(2).max(100), brandNames: z.array(z.string()).max(10).default([]), drugClass: z.string().max(120),
  dosageForms: z.array(z.string()).default([]), routes: z.array(z.string()).default([]), overview: z.string().max(1500), indications: lines, dose: z.string().max(2000),
  contraindications: lines, warnings: lines, adverseEffects: lines, interactions: lines, pregnancy: z.string().max(800).default(""), monitoring: lines, counselling: lines, storage: z.string().max(300).default(""),
  verificationStatus: z.enum(["verified", "pending-review", "under-review"]).default("pending-review"),
  references: z.array(z.object({ authors: z.string().default(""), title: z.string(), source: z.string().default(""), year: z.number().optional() })).default([]),
});
export const GET = route({ perm: "content:write" }, async () => ok(await db.find("drugs", {}, { sort: { genericName: 1 } })));
export const POST = route({ perm: "content:write" }, async ({ req, user }) => {
  const d = await body(req, s);
  const { id, ...rest } = d;
  const clean2 = JSON.parse(JSON.stringify(rest, (_k, v) => (typeof v === "string" ? clean(v) : v)));
  if (!id && (await db.findOne("drugs", { slug: d.slug }))) return fail("Slug already used", 409);
  const data = { ...clean2, reviewedBy: user.name, lastReviewed: new Date().toISOString().slice(0, 10) };
  await audit(user.id, id ? "drug.update" : "drug.create", "drug", id);
  return ok(id ? await db.update("drugs", id, data) : await db.insert("drugs", data), id ? 200 : 201);
});
export const DELETE = route({ perm: "content:publish" }, async ({ req, user }) => { const id = req.nextUrl.searchParams.get("id"); if (!id) return fail("id required"); await db.remove("drugs", id); await audit(user.id, "drug.delete", "drug", id); return ok(); });
