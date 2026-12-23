import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { logActivity, moveStatus } from "@/lib/enquiry";

export const POST = route<{ id: string }>({ limit: { key: "enq-msg", max: 20, windowMs: 3_600_000 } }, async ({ req, params }) => {
  const { text, email } = await body(req, z.object({ text: z.string().min(2).max(3000), email: z.string().email().optional() }));
  const user = await getUser();
  const e = await db.get("enquiries", params.id);
  if (!e) return fail("Not found", 404);
  const owner = user && e.requesterId === user.id;
  const guest = email && e.requester?.email?.toLowerCase() === email.toLowerCase();
  if (!owner && !guest) return fail("Not found", 404);
  const msg = { id: crypto.randomUUID(), from: "requester", text: clean(text), at: new Date().toISOString() };
  let cur = (await db.update("enquiries", e._id, { messages: [...(e.messages ?? []), msg] }))!;
  await logActivity(e._id, user ? { id: user.id, name: user.name } : { name: "Requester" }, "message", "Requester replied");
  if (cur.status === "Awaiting requester") cur = await moveStatus(cur, "Pending review", user, "Requester replied");
  return ok(msg, 201);
});
