import { UsersAdmin } from "@/components/admin/Users";
import { getUser } from "@/lib/auth";
import { permsFor } from "@/lib/rbac";
export const metadata = { title: "Users" };
export default async function Page() { const u = await getUser(); return <UsersAdmin perms={Array.from(permsFor(u?.roles))} />; }
