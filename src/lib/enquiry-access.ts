import type { Doc } from "./db";
import type { SessionUser } from "./auth";
import { can } from "./rbac";

export function canSeeEnquiry(u: SessionUser, e: Doc) {
  if (can(u.roles, "enquiry:triage") || can(u.roles, "enquiry:assign") || can(u.roles, "enquiry:review") || can(u.roles, "enquiry:deliver") || can(u.roles, "settings:manage")) return true;
  return can(u.roles, "enquiry:research") && (e.assignedTo ?? []).includes(u.id);
}
