import { z } from "zod";
import { route, body, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { verifyPassword, createSession } from "@/lib/auth";
import { audit } from "@/lib/audit";

export const POST = route({ limit: { key: "login", max: 10, windowMs: 600_000 } }, async ({ req }) => {
  const { email, password } = await body(req, z.object({ email: z.string().email(), password: z.string().min(1) }));
  const u = await db.findOne("users", { email: email.toLowerCase() });
  // Same message for unknown user / wrong password to avoid account enumeration
  if (!u || !(await verifyPassword(password, u.passwordHash))) return fail("Incorrect email or password", 401);
  if (u.status !== "active") return fail("This account is not active. Please contact the DIU.", 403);
  await createSession(u._id);
  await audit(u._id, "auth.login", "user", u._id);
  const staff = (u.roles as string[]).some((r) => r !== "user");
  return ok({ staff, name: u.name });
});
