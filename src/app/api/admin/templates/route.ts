import { z } from "zod";
import { route, body, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
export const GET = route({ perm: "comms:manage" }, async () => ok(await db.find("templates", {}, { sort: { key: 1 } })));
export const PUT = route({ perm: "comms:manage" }, async ({ req, user }) => {
  const d = await body(req, z.object({ id: z.string(), subject: z.string().min(3).max(160), body: z.string().min(3).max(2000) }));
  if (/patient|diagnos|dose|mg\b/i.test(d.subject)) return fail("Keep clinical detail out of email subjects", 422);
  await audit(user.id, "template.update", "template", d.id);
  return ok(await db.update("templates", d.id, { subject: d.subject, body: d.body }));
});
