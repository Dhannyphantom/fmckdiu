import { z } from "zod";
import { route, body, ok, clean, fail } from "@/lib/api";
import { db } from "@/lib/db";

export const POST = route({ auth: true, limit: { key: "verif", max: 5, windowMs: 86_400_000 } }, async ({ req, user }) => {
  const d = await body(req, z.object({ licenseBody: z.string().min(2).max(120), licenseNumber: z.string().min(2).max(60), evidenceNote: z.string().max(500).optional().default("") }));
  if (await db.findOne("verificationRequests", { userId: user.id, status: "pending" })) return fail("You already have a pending request", 409);
  await db.insert("verificationRequests", { userId: user.id, userName: user.name, designation: user.designation, institution: user.institution, licenseBody: clean(d.licenseBody), licenseNumber: clean(d.licenseNumber), evidenceNote: clean(d.evidenceNote), status: "pending" });
  await db.update("users", user.id, { verificationStatus: "pending" });
  return ok({}, 201);
});
export const GET = route({ auth: true }, async ({ user }) => ok(await db.find("verificationRequests", { userId: user.id }, { sort: { createdAt: -1 } })));
