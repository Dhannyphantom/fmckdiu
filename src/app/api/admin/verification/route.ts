import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
export const GET = route({ perm: "users:verify" }, async ({ user }) => {
  await audit(user.id, "verification.list", "verification");
  return ok(await db.find("verificationRequests", {}, { sort: { createdAt: -1 } }));
});
