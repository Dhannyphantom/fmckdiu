import { z } from "zod";
import { route, body, ok, clean } from "@/lib/api";
import { db } from "@/lib/db";
import { today, REACTIONS } from "@/lib/doses";

const state = async (visitor: string) => {
  const day = today().day;
  const [r, c] = await Promise.all([db.find("doseReactions", { day }), db.find("doseComments", { day })]);
  return {
    counts: REACTIONS.map((e) => r.filter((x) => x.emoji === e).length),
    mine: r.find((x) => x.visitor === visitor)?.emoji ?? null,
    comments: c.map((x) => ({ id: x._id, name: x.name, text: x.text })).reverse().slice(0, 30),
  };
};
export const GET = route({}, async ({ req }) => ok(await state(req.nextUrl.searchParams.get("v") ?? "")));

const schema = z.object({ visitor: z.string().min(8).max(60), emoji: z.enum(REACTIONS).optional(), text: z.string().trim().min(2).max(400).optional() });
export const POST = route({ limit: { key: "dose", max: 30, windowMs: 600_000 } }, async ({ req, user }) => {
  const d = await body(req, schema);
  const day = today().day;
  if (d.text) {
    if (!user) return ok({ error: "Sign in to join the discussion" }, 401);
    await db.insert("doseComments", { day, userId: user.id, name: user.name, text: clean(d.text) });
  }
  if (d.emoji) {
    const prev = await db.findOne("doseReactions", { day, visitor: d.visitor });
    if (prev) await db.update("doseReactions", prev._id, { emoji: d.emoji });
    else await db.insert("doseReactions", { day, visitor: d.visitor, emoji: d.emoji });
  }
  return ok(await state(d.visitor));
});
export const DELETE = route({ perm: "content:publish" }, async ({ req }) => {
  await db.remove("doseComments", req.nextUrl.searchParams.get("id") ?? "");
  return ok();
});
