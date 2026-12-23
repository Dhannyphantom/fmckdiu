import { route, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { canSeeEnquiry } from "@/lib/enquiry-access";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";

export const GET = route<{ id: string }>({ perm: "enquiry:view" }, async ({ params, user }) => {
  const e = await db.get("enquiries", params.id);
  if (!e || !canSeeEnquiry(user, e)) return fail("Not found", 404);
  const [activities, responses, staff] = await Promise.all([
    db.find("enquiryActivities", { enquiryId: e._id }, { sort: { timestamp: 1 } }),
    db.find("enquiryResponses", { enquiryId: e._id }, { sort: { version: 1 } }),
    db.find("users", { roles: { $in: ["pharmacist", "coordinator", "reviewer"] } }),
  ]);
  await audit(user.id, "enquiry.read", "enquiry", e._id);
  return ok({
    enquiry: e, activities, responses,
    staff: staff.map((s) => ({ id: s._id, name: s.name, roles: s.roles })),
    can: {
      triage: can(user.roles, "enquiry:triage"), assign: can(user.roles, "enquiry:assign"), research: can(user.roles, "enquiry:research"),
      review: can(user.roles, "enquiry:review"), deliver: can(user.roles, "enquiry:deliver"),
    },
    me: user.id,
  });
});
