import { route, body, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { pubSchema, slugify } from "../route";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";

export const GET = route<{ id: string }>({ perm: "content:write" }, async ({ params }) => {
  const p = await db.get("publications", params.id);
  return p ? ok(p) : fail("Not found", 404);
});

export const PATCH = route<{ id: string }>({ perm: "content:write" }, async ({ req, params, user }) => {
  const p = await db.get("publications", params.id);
  if (!p) return fail("Not found", 404);
  const d = await body(req, pubSchema.partial());
  if (d.slug && d.slug !== p.slug && (await db.findOne("publications", { slug: d.slug }))) return fail("That slug is already used", 409);
  // snapshot previous version (kept for comparison / rollback); published content bumps the version number
  const versions = [{ version: p.version, title: p.title, body: p.body, summary: p.summary, at: new Date().toISOString(), by: user.name }, ...(p.versions ?? [])].slice(0, 20);
  const wasLive = p.status === "published";
  const patch: Record<string, unknown> = { ...d, versions, version: wasLive ? p.version + 1 : p.version, lastEditedBy: user.name };
  if (wasLive && !can(user.roles, "content:publish")) return fail("Only an editor with publish rights can change live content", 403);
  if (wasLive) patch.lastReviewed = new Date().toISOString().slice(0, 10);
  if (!d.slug && d.title && p.status === "draft") patch.slug = p.slug;
  void slugify;
  patch.history = [{ at: new Date().toISOString(), action: wasLive ? "updated live" : "edited", by: user.name }, ...(p.history ?? [])].slice(0, 50);
  await audit(user.id, "publication.update", "publication", p._id);
  return ok(await db.update("publications", p._id, patch));
});
