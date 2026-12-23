import { db, type Doc } from "./db";

/** Promote due scheduled items, then return published publications (newest first). */
export async function listPublished(filter: Record<string, unknown> = {}, limit?: number): Promise<Doc[]> {
  const due = await db.find("publications", { status: "scheduled", scheduledAt: { $lte: new Date().toISOString() } });
  for (const p of due) await db.update("publications", p._id, { status: "published", publishedAt: p.scheduledAt });
  return db.find("publications", { ...filter, status: "published" }, { sort: { publishedAt: -1 }, limit });
}

export const cardOf = (p: Doc) => ({
  id: p._id, slug: p.slug, title: p.title, type: p.type, category: p.category, summary: p.summary, author: p.author,
  publishedAt: p.publishedAt, views: p.views ?? 0, coverTheme: p.coverTheme ?? 0, image: p.image, severity: p.severity, tags: p.tags ?? [], edition: p.edition, duration: p.duration,
});
