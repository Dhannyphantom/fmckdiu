import { z } from "zod";
import { randomUUID } from "node:crypto";
import { route, body, ok } from "@/lib/api";
import { db } from "@/lib/db";

export const POST = route({ limit: { key: "sub", max: 6, windowMs: 3_600_000 } }, async ({ req }) => {
  const d = await body(req, z.object({ email: z.string().email(), consent: z.literal(true) }));
  const email = d.email.toLowerCase();
  const ex = await db.findOne("subscribers", { email });
  if (!ex) await db.insert("subscribers", { email, consent: true, unsubscribeToken: randomUUID(), status: "active" });
  else if (ex.status !== "active") await db.update("subscribers", ex._id, { status: "active" });
  return ok({ message: "You're subscribed. You can unsubscribe at any time." }, 201);
});
export const DELETE = route({ limit: { key: "unsub", max: 10, windowMs: 3_600_000 } }, async ({ req }) => {
  const t = req.nextUrl.searchParams.get("token");
  const s = t && (await db.findOne("subscribers", { unsubscribeToken: t }));
  if (s) await db.update("subscribers", s._id, { status: "unsubscribed" });
  return ok();
});
