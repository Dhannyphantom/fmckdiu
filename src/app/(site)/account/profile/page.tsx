import { db } from "@/lib/db";
import { getUser, publicUser } from "@/lib/auth";
import { ProfileForm } from "@/components/ui/ProfileForm";
export const dynamic = "force-dynamic";
export default async function Page() {
  const u = (await getUser())!;
  const [me, reqs] = await Promise.all([db.get("users", u.id), db.find("verificationRequests", { userId: u.id }, { sort: { createdAt: -1 } })]);
  return <ProfileForm user={JSON.parse(JSON.stringify(publicUser(me!)))} requests={JSON.parse(JSON.stringify(reqs.map(({ licenseNumber: _l, ...r }) => r)))} />;
}
