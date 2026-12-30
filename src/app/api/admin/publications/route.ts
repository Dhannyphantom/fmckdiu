import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { PUBLICATION_TYPES } from "@/lib/constants";
import { audit } from "@/lib/audit";

export const pubSchema = z.object({
  title: z.string().min(3).max(200), slug: z.string().regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only").min(3).max(120).optional(),
  type: z.enum(PUBLICATION_TYPES.map((t) => t.value) as [string, ...string[]]), summary: z.string().max(400).default(""),
  body: z.string().max(60000).default(""), category: z.string().max(80).default(""), tags: z.array(z.string().max(40)).max(15).default([]),
  reviewer: z.string().max(100).optional().default(""), coverTheme: z.number().int().min(0).max(5).default(0),
  references: z.array(z.object({ authors: z.string().default(""), title: z.string(), source: z.string().default(""), year: z.number().optional(), url: z.string().default("") })).max(60).default([]),
  seoDescription: z.string().max(200).optional().default(""),
  image: z.string().url().startsWith("https://").max(500).optional(),
  // bulletin
  bulletinId: z.string().max(40).optional(), issuingSource: z.string().max(160).optional(), affectedProduct: z.string().max(160).optional(),
  severity: z.enum(["high", "moderate", "low"]).optional(), actionRequired: z.string().max(800).optional(), issueDate: z.string().optional(),
  bulletinStatus: z.enum(["active", "updated", "withdrawn"]).optional(), geography: z.string().max(100).optional(), sourceUrl: z.string().max(400).optional(),
  // others
  steps: z.array(z.string().max(80)).max(10).optional(), altText: z.string().max(400).optional(), videoUrl: z.string().max(400).optional(),
  duration: z.string().max(20).optional(), transcript: z.string().max(20000).optional(), edition: z.string().max(60).optional(), fileUrl: z.string().max(400).optional(),
  fileType: z.string().max(20).optional(),
});

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);

export const GET = route({ perm: "content:write" }, async ({ req }) => {
  const sp = req.nextUrl.searchParams;
  const f: Record<string, unknown> = {};
  if (sp.get("status")) f.status = sp.get("status");
  if (sp.get("type")) f.type = sp.get("type");
  let rows = await db.find("publications", f, { sort: { updatedAt: -1 } });
  const q = sp.get("q")?.toLowerCase();
  if (q) rows = rows.filter((p) => `${p.title} ${p.category} ${p.author}`.toLowerCase().includes(q));
  return ok(rows.map(({ body: _b, ...r }) => r));
});

export const POST = route({ perm: "content:write" }, async ({ req, user }) => {
  const d = await body(req, pubSchema);
  const base = d.slug || slugify(d.title) || "publication";
  let slug = base;
  for (let n = 2; await db.findOne("publications", { slug }); n++) slug = `${base}-${n}`;
  const p = await db.insert("publications", {
    ...d, title: clean(d.title), slug, author: user.name, authorId: user.id, status: "draft", version: 1, views: 0, tags: d.tags.map(clean),
    history: [{ at: new Date().toISOString(), action: "created", by: user.name }], versions: [],
  });
  await audit(user.id, "publication.create", "publication", p._id);
  return ok(p, 201);
});
