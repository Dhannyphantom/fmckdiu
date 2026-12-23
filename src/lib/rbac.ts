export const ROLES = [
  "user", "coordinator", "pharmacist", "reviewer", "editor", "moderator", "admin", "superadmin",
] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  user: "Registered user",
  coordinator: "Enquiry coordinator",
  pharmacist: "Research pharmacist",
  reviewer: "Reviewer / approving pharmacist",
  editor: "Editor / content manager",
  moderator: "Moderator",
  admin: "DIU administrator",
  superadmin: "Super administrator",
};

export type Perm =
  | "enquiry:view" | "enquiry:triage" | "enquiry:assign" | "enquiry:research" | "enquiry:review" | "enquiry:deliver"
  | "content:write" | "content:publish" | "bulletin:approve"
  | "community:moderate" | "users:view" | "users:manage" | "users:verify"
  | "reports:view" | "settings:manage" | "audit:view" | "comms:manage" | "roles:assign";

const P: Record<Role, Perm[]> = {
  user: [],
  coordinator: ["enquiry:view", "enquiry:triage", "enquiry:assign", "enquiry:deliver", "reports:view"],
  pharmacist: ["enquiry:view", "enquiry:research"],
  reviewer: ["enquiry:view", "enquiry:review", "enquiry:deliver", "bulletin:approve", "content:write"],
  editor: ["content:write", "content:publish", "comms:manage"],
  moderator: ["community:moderate"],
  admin: [
    "enquiry:view", "enquiry:triage", "enquiry:assign", "enquiry:deliver", "content:write", "content:publish",
    "community:moderate", "users:view", "users:manage", "users:verify", "reports:view", "settings:manage",
    "comms:manage", "audit:view", "bulletin:approve",
  ],
  superadmin: [
    "enquiry:view", "enquiry:triage", "enquiry:assign", "enquiry:research", "enquiry:review", "enquiry:deliver",
    "content:write", "content:publish", "bulletin:approve", "community:moderate", "users:view", "users:manage",
    "users:verify", "reports:view", "settings:manage", "audit:view", "comms:manage", "roles:assign",
  ],
};

export function permsFor(roles: string[] = []): Set<Perm> {
  return new Set(roles.flatMap((r) => P[r as Role] ?? []));
}
export const can = (roles: string[] | undefined, perm: Perm) => permsFor(roles).has(perm);
export const isStaff = (roles: string[] | undefined) => (roles ?? []).some((r) => r !== "user");
export const PERMISSION_MATRIX = P;
