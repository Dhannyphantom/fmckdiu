import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { Comments, Actions } from "@/components/ui/Engage";
import { TLink } from "@/components/motion/TLink";
import { fmtDate } from "@/lib/format";
import { BadgeCheck, ArrowLeft } from "lucide-react";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Discussion" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const d = await db.get("discussions", (await params).id);
  if (!d || d.status !== "visible") notFound();
  const u = await getUser();
  const [cs, users] = await Promise.all([db.find("comments", { targetType: "discussion", targetId: d._id, status: { $in: ["visible", "hidden"] } }, { sort: { createdAt: 1 } }), db.find("users")]);
  const um = Object.fromEntries(users.map((x) => [x._id, x]));
  const a = um[d.authorId];
  const comments = cs.map((c) => ({ id: c._id, parentId: c.parentId, body: c.status === "hidden" ? null : c.body, hidden: c.status === "hidden", createdAt: c.createdAt, author: um[c.userId]?.name ?? "Member", verified: um[c.userId]?.verificationStatus === "verified", mine: u?.id === c.userId }));
  return (
    <div className="wrap max-w-3xl pb-10 pt-32">
      <TLink href="/community" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft size={15} />Community</TLink>
      <span className="rounded-md bg-teal-tint px-2 py-1 text-xs font-bold text-teal">{d.category}</span>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight">{d.title}</h1>
      <p className="mt-2 flex items-center gap-2 text-sm text-ink-3">{a?.name}{a?.verificationStatus === "verified" && <span className="flex items-center gap-1 rounded-full bg-primary-tint px-2 py-0.5 text-[11px] font-bold text-primary"><BadgeCheck size={12} />Verified professional</span>} · {fmtDate(d.createdAt)}</p>
      <p className="mt-6 whitespace-pre-wrap leading-relaxed text-ink-2">{d.body}</p>
      <div className="mt-6"><Actions targetType="discussion" targetId={d._id} signedIn={!!u} title={d.title} /></div>
      <div className="mt-10"><Comments targetType="discussion" targetId={d._id} signedIn={!!u} locked={d.locked} preloaded={comments} /></div>
    </div>
  );
}
