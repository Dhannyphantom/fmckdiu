import { z } from "zod";
import { route, body, ok } from "@/lib/api";
import { db } from "@/lib/db";

export const GET = route({ auth: true }, async ({ user }) => ok(await db.find("notifications", { userId: user.id }, { sort: { createdAt: -1 }, limit: 30 })));
export const PATCH = route({ auth: true }, async ({ req, user }) => {
  const { id } = await body(req, z.object({ id: z.string().optional() }));
  const rows = await db.find("notifications", { userId: user.id, readAt: null });
  for (const n of rows.filter((n) => !id || n._id === id)) await db.update("notifications", n._id, { readAt: new Date().toISOString() });
  return ok();
});
