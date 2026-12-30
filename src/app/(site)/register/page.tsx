import { pageMeta } from "@/lib/seo";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { AuthSwitch } from "@/components/ui/AuthSwitch";
export const metadata = pageMeta("/register", "Register", "Your Drug Information Unit account.", false);
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; token?: string }> }) {
  const sp = await searchParams; void sp; void redirect; void getUser;
  if (await getUser()) redirect("/account");
  return <div className="wrap flex min-h-[80vh] items-center pt-28 pb-16"><AuthSwitch initial="register" /></div>;
}
