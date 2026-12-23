import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";

export const POST = route({ auth: true, limit: { key: "report", max: 15, windowMs: 3_600_000 } }, async ({ req, user }) => {
  const d = await body(req, z.object({
    targetType: z.enum(["comment", "discussion", "profile"]), targetId: z.string(),
    reason: z.enum(["misinformation", "harassment", "spam", "patient-information", "unsafe-advice", "other"]), details: z.string().max(600).optional().default(""),
  }));
  if (await db.findOne("reports", { reporterId: user.id, targetId: d.targetId, status: "open" })) return fail("You have already reported this", 409);
  await db.insert("reports", { ...d, details: clean(d.details), reporterId: user.id, status: "open" });
  return ok({}, 201);
});
