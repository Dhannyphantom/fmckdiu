import { z } from "zod";
import { route, body, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { ROLES } from "@/lib/rbac";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export const PATCH = route<{ id: string }>({ perm: "users:manage" }, async ({ req, params, user }) => {
  const d = await body(req, z.object({ status: z.enum(["active", "suspended", "deactivated"]).optional(), roles: z.array(z.enum(ROLES)).min(1).optional(), team: z.boolean().optional(), title: z.string().max(100).optional(), reason: z.string().max(300).optional() }));
  const t = await db.get("users", params.id);
  if (!t) return fail("Not found", 404);
  if (d.roles && !can(user.roles, "roles:assign")) return fail("Only a super administrator can change roles", 403);
  if (t._id === user.id && (d.status || d.roles)) return fail("You cannot change your own status or roles", 409);
  if (t.roles?.includes("superadmin") && !user.roles.includes("superadmin")) return fail("Only a super administrator can change this account", 403);
  const { reason, ...patch } = d;
  await audit(user.id, "user.update", "user", t._id, { ...patch, reason });
  return ok(await db.update("users", t._id, patch));
});
