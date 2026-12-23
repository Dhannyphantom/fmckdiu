import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { ResetForm } from "@/components/ui/AuthForms";
export const metadata: Metadata = { title: "Reset password" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; token?: string }> }) {
  const sp = await searchParams; void sp; void redirect; void getUser;
  
  return <div className="wrap flex min-h-[80vh] items-center pt-28 pb-16"><ResetForm token={sp.token ?? ""} /></div>;
}
