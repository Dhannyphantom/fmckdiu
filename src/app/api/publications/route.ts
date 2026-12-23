import { route, ok } from "@/lib/api";
import { listPublished, cardOf } from "@/lib/content";

export const GET = route({}, async ({ req }) => {
  const sp = req.nextUrl.searchParams;
  const f: Record<string, unknown> = {};
  if (sp.get("type")) f.type = sp.get("type");
  if (sp.get("category")) f.category = sp.get("category");
  let rows = await listPublished(f);
  const q = sp.get("q")?.toLowerCase();
  if (q) rows = rows.filter((p) => [p.title, p.summary, (p.tags ?? []).join(" "), p.category].join(" ").toLowerCase().includes(q));
  const limit = Number(sp.get("limit")) || undefined;
  return ok(rows.slice(0, limit).map(cardOf));
});
