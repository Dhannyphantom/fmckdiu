import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
import { publicUser } from "@/lib/auth";
export const GET = route({ perm: "users:view" }, async ({ req }) => {
  const sp = req.nextUrl.searchParams;
  let rows = await db.find("users", {}, { sort: { createdAt: -1 } });
  const q = sp.get("q")?.toLowerCase();
  if (q) rows = rows.filter((u) => `${u.name} ${u.email} ${u.institution ?? ""}`.toLowerCase().includes(q));
  if (sp.get("status")) rows = rows.filter((u) => u.status === sp.get("status"));
  if (sp.get("verified")) rows = rows.filter((u) => u.verificationStatus === sp.get("verified"));
  return ok(rows.map(publicUser));
});
