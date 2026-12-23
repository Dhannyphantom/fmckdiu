import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";

export const POST = route<{ id: string }>({ perm: "users:verify" }, async ({ req, params, user }) => {
  const d = await body(req, z.object({ decision: z.enum(["approve", "reject", "more-info", "revoke"]), reason: z.string().max(400).optional().default(""), method: z.string().max(120).optional().default("Manual credential check"), recheck: z.string().optional() }));
  const r = await db.get("verificationRequests", params.id);
  if (!r) return fail("Not found", 404);
  if (d.decision !== "approve" && !d.reason.trim()) return fail("Please record a reason", 422);
  const map = { approve: ["approved", "verified"], reject: ["rejected", "unverified"], "more-info": ["more-info", "pending"], revoke: ["revoked", "unverified"] } as const;
  const [st, us] = map[d.decision];
  await db.update("verificationRequests", r._id, { status: st, decisionBy: user.name, decisionAt: new Date().toISOString(), reason: clean(d.reason), method: d.method, recheckAt: d.recheck ?? null });
  await db.update("users", r.userId, { verificationStatus: us });
  await db.insert("notifications", { userId: r.userId, type: "verification", title: `Professional verification: ${st}`, body: d.reason ? clean(d.reason) : "Your professional verification was approved.", link: "/account/profile", readAt: null });
  await audit(user.id, `verification.${d.decision}`, "user", r.userId, { reason: d.reason });
  void notify;
  return ok();
});
