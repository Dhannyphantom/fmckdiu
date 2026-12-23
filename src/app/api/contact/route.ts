import { z } from "zod";
import { route, body, ok, clean } from "@/lib/api";
import { db } from "@/lib/db";
export const POST = route({ limit: { key: "contact", max: 5, windowMs: 3_600_000 } }, async ({ req }) => {
  const d = await body(req, z.object({ name: z.string().min(2).max(100), email: z.string().email(), kind: z.enum(["general", "feedback", "appeal"]), message: z.string().min(10).max(3000) }));
  await db.insert("contactMessages", { ...d, name: clean(d.name), message: clean(d.message), status: "new" });
  return ok({}, 201);
});
