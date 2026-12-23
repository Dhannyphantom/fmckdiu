import { route, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { requesterView } from "@/lib/enquiry";
import { getUser } from "@/lib/auth";

/** Owner (signed in) OR guest with matching reference + email. */
export const GET = route<{ id: string }>({ limit: { key: "enq-get", max: 40, windowMs: 600_000 } }, async ({ req, params }) => {
  const user = await getUser();
  const sp = req.nextUrl.searchParams;
  let e = await db.get("enquiries", params.id);
  if (!e && sp.get("email")) e = await db.findOne("enquiries", { reference: params.id });
  if (!e) return fail("We could not find that enquiry", 404);
  const owner = user && e.requesterId === user.id;
  const guest = sp.get("email") && e.requester?.email?.toLowerCase() === sp.get("email")!.toLowerCase() && e.reference === (sp.get("ref") ?? e.reference);
  if (!owner && !guest) return fail("We could not find that enquiry", 404);
  return ok(await requesterView(e));
});
