import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getUser } from "@/lib/auth";
import { permsFor } from "@/lib/rbac";
import { AdminShell } from "@/components/admin/Shell";
import { Template } from "./template-client";

export const metadata: Metadata = { title: { default: "Admin console", template: "%s | DIU Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await getUser();
  if (!u) redirect("/login?next=/admin");
  if (!u.roles.some((r) => r !== "user")) redirect("/account");
  return <AdminShell user={{ name: u.name, roles: u.roles }} perms={Array.from(permsFor(u.roles))}><Template>{children}</Template></AdminShell>;
}
