import { z } from "zod";
import { route, body, ok, fail, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";

export const POST = route<{ id: string }>({ limit: { key: "enq-fb", max: 10, windowMs: 3_600_000 } }, async ({ req, params }) => {
  const d = await body(req, z.object({ rating: z.number().int().min(1).max(5), answered: z.boolean(), comments: z.string().max(1000).optional().default(""), email: z.string().email().optional() }));
  const user = await getUser();
  const e = await db.get("enquiries", params.id);
  if (!e || !["Responded", "Closed"].includes(e.status)) return fail("Feedback opens once a response has been delivered", 400);
  const owner = user && e.requesterId === user.id;
  const guest = d.email && e.requester?.email?.toLowerCase() === d.email.toLowerCase();
  if (!owner && !guest) return fail("Not found", 404);
  if (await db.findOne("feedback", { enquiryId: e._id })) return fail("Feedback already received. Thank you!", 409);
  await db.insert("feedback", { enquiryId: e._id, userId: user?.id ?? null, rating: d.rating, answered: d.answered, comments: clean(d.comments) });
  return ok({}, 201);
});
