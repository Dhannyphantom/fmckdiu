import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { AuthSwitch } from "@/components/ui/AuthSwitch";
export const metadata: Metadata = { title: "Sign in" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; token?: string }> }) {
  const sp = await searchParams; void sp; void redirect; void getUser;
  if (await getUser()) redirect(sp.next?.startsWith("/") ? sp.next : "/account");
  return <div className="wrap flex min-h-[80vh] items-center pt-28 pb-16"><AuthSwitch initial="login" next={sp.next} /></div>;
}
