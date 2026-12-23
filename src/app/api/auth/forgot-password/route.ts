import { z } from "zod";
import { randomUUID } from "node:crypto";
import { route, body, ok } from "@/lib/api";
import { db } from "@/lib/db";
import { notify } from "@/lib/notify";

export const POST = route({ limit: { key: "forgot", max: 5, windowMs: 3_600_000 } }, async ({ req }) => {
  const { email } = await body(req, z.object({ email: z.string().email() }));
  const u = await db.findOne("users", { email: email.toLowerCase() });
  if (u) {
    const token = randomUUID();
    await db.update("users", u._id, { resetToken: token, resetExpires: new Date(Date.now() + 3_600_000).toISOString() });
    await notify({ email: u.email, type: "password_reset", title: "Reset your password", body: "Use the secure link to choose a new password. It expires in one hour.", link: `/reset-password?token=${token}` });
  }
  return ok({ message: "If that email exists, a reset link has been sent." });
});
