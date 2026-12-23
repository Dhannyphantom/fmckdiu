import { z } from "zod";
import { route, body, ok, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { publicUser } from "@/lib/auth";
import { REQUESTER_CATEGORIES } from "@/lib/constants";

export const GET = route({ auth: true }, async ({ user }) => ok(publicUser((await db.get("users", user.id))!)));

export const PATCH = route({ auth: true }, async ({ req, user }) => {
  const d = await body(req, z.object({
    name: z.string().min(2).max(100).optional(), institution: z.string().max(160).optional(),
    department: z.string().max(120).optional(), bio: z.string().max(600).optional(), phone: z.string().max(30).optional(),
    designation: z.enum(REQUESTER_CATEGORIES).optional(), interests: z.string().max(200).optional(),
    prefs: z.object({ email: z.boolean() }).optional(),
  }));
  const cur = (await db.get("users", user.id))!;
  const patch: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(d)) patch[k] = typeof v === "string" ? clean(v) : v;
  // changing verified credentials triggers re-verification
  if (cur.verificationStatus === "verified" && ((d.designation && d.designation !== cur.designation) || (d.institution !== undefined && d.institution !== cur.institution)))
    patch.verificationStatus = "unverified";
  return ok(publicUser((await db.update("users", user.id, patch))!));
});
