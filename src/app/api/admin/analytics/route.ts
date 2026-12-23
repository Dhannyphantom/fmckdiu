import { NextResponse } from "next/server";
import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";

const median = (a: number[]) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const tally = (rows: string[]) => Object.entries(rows.reduce<Record<string, number>>((m, k) => ((m[k || "Unspecified"] = (m[k || "Unspecified"] ?? 0) + 1), m), {})).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

export const GET = route({ perm: "reports:view" }, async ({ req, user }) => {
  const sp = req.nextUrl.searchParams;
  const from = sp.get("from") ?? "0000", to = sp.get("to") ?? "9999";
  const includeSample = sp.get("sample") !== "0";
  const all = await db.find("enquiries");
  const sampleCount = all.filter((e) => e.isSample).length;
  const rows = all.filter((e) => e.createdAt.slice(0, 10) >= from && e.createdAt.slice(0, 10) <= to && (includeSample || !e.isSample));
  const [acts, resps, pubs, fb, users] = await Promise.all([db.find("enquiryActivities"), db.find("enquiryResponses"), db.find("publications"), db.find("feedback"), db.find("users")]);
  const ids = new Set(rows.map((r) => r._id));
  const hrs = (a: string, b: string) => (+new Date(b) - +new Date(a)) / 3_600_000;

  const first: number[] = [], full: number[] = [];
  for (const e of rows) {
    const a = acts.filter((x) => x.enquiryId === e._id && x.action !== "created").sort((p, q) => p.timestamp.localeCompare(q.timestamp))[0];
    if (a) first.push(hrs(e.createdAt, a.timestamp));
    const r = resps.find((x) => x.enquiryId === e._id && x.deliveredAt);
    if (r) full.push(hrs(e.createdAt, r.deliveredAt));
  }
  const by = (st: string[]) => rows.filter((e) => st.includes(e.status)).length;
  const nowIso = new Date().toISOString();
  const open = rows.filter((e) => !["Responded", "Closed", "Declined/referred"].includes(e.status));
  const trendMap: Record<string, number> = {};
  const gran = sp.get("gran") ?? "day";
  for (const e of rows) {
    const d = new Date(e.createdAt);
    const k = gran === "month" ? e.createdAt.slice(0, 7) : gran === "week" ? (() => { const x = new Date(d); x.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return x.toISOString().slice(0, 10); })() : e.createdAt.slice(0, 10);
    trendMap[k] = (trendMap[k] ?? 0) + 1;
  }
  const trend = Object.entries(trendMap).sort(([a], [b]) => a.localeCompare(b)).map(([label, value]) => ({ label, value }));
  const um = Object.fromEntries(users.map((u) => [u._id, u.name]));
  const workload = tally(open.flatMap((e) => (e.assignedTo ?? []).map((id: string) => um[id] ?? "Staff")));
  const aging = [["0–2 days", 0, 2], ["3–7 days", 3, 7], ["8+ days", 8, 9999]].map(([label, lo, hi]) => ({ label: label as string, value: open.filter((e) => { const d = (Date.now() - +new Date(e.createdAt)) / 86_400_000; return d >= (lo as number) && d < (hi as number) + 1; }).length }));

  const data = {
    sampleCount, includeSample,
    cards: { total: rows.length, pendingTriage: by(["Submitted", "Pending review"]), urgentFlagged: rows.filter((e) => e.flagged || e.urgency === "emergency").length, assigned: by(["Assigned", "In research", "Draft response"]), awaiting: by(["Awaiting requester"]), underReview: by(["Under review"]), responded: by(["Responded"]), closed: by(["Closed"]) },
    trend, byType: tally(rows.flatMap((e) => e.types ?? [])), byCategory: tally(rows.map((e) => e.requester?.category)), byPurpose: tally(rows.flatMap((e) => e.purposes ?? [])), byUrgency: tally(rows.map((e) => e.urgency)),
    response: { firstActionMedianH: median(first), fullMedianH: median(full), fullAvgH: full.length ? full.reduce((a, b) => a + b, 0) / full.length : null, delivered: full.length },
    overdue: open.filter((e) => e.dueAt && e.dueAt < nowIso).length, reopened: by(["Reopened"]), workload, aging,
    closureRate: rows.length ? Math.round((by(["Responded", "Closed", "Declined/referred"]) / rows.length) * 100) : 0,
    publications: { total: pubs.length, published: pubs.filter((p) => p.status === "published").length, awaitingReview: pubs.filter((p) => p.status === "in-review").length, scheduled: pubs.filter((p) => p.status === "scheduled").length, drafts: pubs.filter((p) => p.status === "draft").length, views: pubs.reduce((a, p) => a + (p.views ?? 0), 0), top: [...pubs].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 5).map((p) => ({ label: p.title, value: p.views ?? 0 })) },
    feedback: { count: fb.filter((f) => ids.has(f.enquiryId)).length, avg: fb.length ? fb.reduce((a, f) => a + f.rating, 0) / fb.length : null },
  };

  if (sp.get("format") === "csv") {
    await audit(user.id, "report.export", "analytics", undefined, { from, to });
    // aggregated + small-cell suppression (<5 shown as "<5") to reduce re-identification risk
    const sup = (n: number) => (n > 0 && n < 5 ? "<5" : String(n));
    const lines = ["section,label,count", ...(["byType", "byCategory", "byPurpose", "byUrgency"] as const).flatMap((s) => data[s].map((r) => `${s},"${r.label}",${sup(r.value)}`)), ...trend.map((r) => `trend,${r.label},${sup(r.value)}`)];
    return new NextResponse(lines.join("\n"), { headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="diu-report-${new Date().toISOString().slice(0, 10)}.csv"` } });
  }
  return ok(data);
});
