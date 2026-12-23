import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { requesterView } from "@/lib/enquiry";
import { MyEnquiry } from "@/components/ui/MyEnquiry";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = (await getUser())!;
  const e = await db.get("enquiries", (await params).id);
  if (!e || e.requesterId !== u.id) notFound();
  return <MyEnquiry initial={JSON.parse(JSON.stringify(await requesterView(e)))} />;
}
