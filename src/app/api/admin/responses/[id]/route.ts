import { z } from "zod";
import { route, body, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";

const ref = z.object({ authors: z.string().max(300).optional().default(""), title: z.string().max(400), source: z.string().max(300).optional().default(""), year: z.number().optional(), url: z.string().max(400).optional().default("") });
const schema = z.object({
  questionSummary: z.string().max(3000), background: z.string().max(4000), searchStrategy: z.string().max(4000), evidence: z.string().max(8000),
  findings: z.string().max(8000), response: z.string().max(8000), clinical: z.string().max(4000), references: z.array(ref).max(60),
}).partial();

export const PATCH = route<{ id: string }>({ perm: "enquiry:research" }, async ({ req, params, user }) => {
  const r = await db.get("enquiryResponses", params.id);
  if (!r) return fail("Not found", 404);
  if (r.locked || !["draft", "revision"].includes(r.approvalState)) return fail("This version is locked. Create a new version to make changes.", 409);
  if (r.preparedBy !== user.id) return fail("Only the preparing pharmacist can edit this draft", 403);
  return ok(await db.update("enquiryResponses", r._id, await body(req, schema)));
});
