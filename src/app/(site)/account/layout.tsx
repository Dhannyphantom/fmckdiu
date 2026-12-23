import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { AccountNav } from "@/components/ui/AccountNav";
import { PageHero } from "@/components/ui/PageHero";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const u = await getUser();
  if (!u) redirect("/login?next=/account");
  return (<><PageHero eyebrow="My account" title={`Hello, ${u.name.split(" ")[0]}`} /><div className="wrap grid gap-8 pb-10 pt-6 lg:grid-cols-[220px_1fr]"><AccountNav /><div className="min-w-0">{children}</div></div></>);
}
