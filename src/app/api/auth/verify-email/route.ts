import { z } from "zod";
import { route, body, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";

export const POST = route({ limit: { key: "verify", max: 20, windowMs: 3_600_000 } }, async ({ req }) => {
  const { token } = await body(req, z.object({ token: z.string().min(10) }));
  const u = await db.findOne("users", { verifyToken: token });
  if (!u) return fail("This verification link is invalid", 400);
  await db.update("users", u._id, { emailVerified: true, verifyToken: null });
  return ok();
});
