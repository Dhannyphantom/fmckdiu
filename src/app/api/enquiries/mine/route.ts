import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
import { requesterView } from "@/lib/enquiry";

export const GET = route({ auth: true }, async ({ user }) => {
  const rows = await db.find("enquiries", { requesterId: user.id }, { sort: { createdAt: -1 } });
  return ok(await Promise.all(rows.map(requesterView)));
});
