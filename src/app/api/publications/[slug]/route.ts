import { route, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { listPublished } from "@/lib/content";

export const GET = route<{ slug: string }>({ limit: { key: "pub", max: 120, windowMs: 60_000 } }, async ({ params }) => {
  await listPublished();
  const p = await db.findOne("publications", { slug: params.slug, status: "published" });
  if (!p) return fail("Not found", 404);
  await db.update("publications", p._id, { views: (p.views ?? 0) + 1 });
  return ok(p);
});
