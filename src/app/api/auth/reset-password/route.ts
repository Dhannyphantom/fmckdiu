import { z } from "zod";
import { route, body, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { audit } from "@/lib/audit";

export const POST = route({ limit: { key: "reset", max: 10, windowMs: 3_600_000 } }, async ({ req }) => {
  const { token, password } = await body(req, z.object({ token: z.string().min(10), password: z.string().min(10).max(128) }));
  const u = await db.findOne("users", { resetToken: token });
  if (!u || !u.resetExpires || u.resetExpires < new Date().toISOString()) return fail("This reset link is invalid or has expired", 400);
  await db.update("users", u._id, { passwordHash: await hashPassword(password), resetToken: null, resetExpires: null });
  await audit(u._id, "auth.password_reset", "user", u._id);
  return ok();
});
