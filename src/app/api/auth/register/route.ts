import { z } from "zod";
import { randomUUID } from "node:crypto";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { hashPassword, createSession } from "@/lib/auth";
import { REQUESTER_CATEGORIES } from "@/lib/constants";
import { notify } from "@/lib/notify";

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(160),
  password: z.string().min(10, "Use at least 10 characters").max(128),
  designation: z.enum(REQUESTER_CATEGORIES),
  institution: z.string().max(160).optional().default(""),
});

export const POST = route({ limit: { key: "register", max: 8, windowMs: 3_600_000 } }, async ({ req }) => {
  const d = await body(req, schema);
  const email = d.email.toLowerCase();
  if (await db.findOne("users", { email })) return fail("An account with this email already exists", 409);
  const verifyToken = randomUUID();
  const u = await db.insert("users", {
    name: clean(d.name), email, passwordHash: await hashPassword(d.password), roles: ["user"], status: "active",
    designation: d.designation, institution: clean(d.institution), emailVerified: false, verifyToken, verificationStatus: "unverified",
    prefs: { email: true },
  });
  await notify({ userId: u._id, email, type: "verification", title: "Verify your email", body: "Welcome to the FMC Keffi DIU. Confirm your email address to finish setting up.", link: `/verify-email?token=${verifyToken}` });
  await createSession(u._id);
  return ok({ id: u._id }, 201);
});
