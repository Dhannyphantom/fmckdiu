import { pageMeta } from "@/lib/seo";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { ForgotForm } from "@/components/ui/AuthForms";
export const metadata = pageMeta("/forgot-password", "Forgot password", "Your Drug Information Unit account.", false);
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; token?: string }> }) {
  const sp = await searchParams; void sp; void redirect; void getUser;
  
  return <div className="wrap flex min-h-[80vh] items-center pt-28 pb-16"><ForgotForm  /></div>;
}
