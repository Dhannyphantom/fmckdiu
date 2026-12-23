import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { CommunityBoard } from "@/components/ui/CommunityBoard";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
export const metadata: Metadata = { title: "Community" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const [rows, users, u] = await Promise.all([db.find("discussions", { status: "visible" }), db.find("users"), getUser()]);
  const um = Object.fromEntries(users.map((x) => [x._id, x]));
  const counts = await Promise.all(rows.map((r) => db.count("comments", { targetType: "discussion", targetId: r._id, status: "visible" })));
  const threads = rows.map((r, i) => ({ id: r._id, title: r.title, category: r.category, body: r.body, createdAt: r.createdAt, pinned: r.pinned, locked: r.locked, author: um[r.authorId]?.name ?? "Member", verified: um[r.authorId]?.verificationStatus === "verified", replies: counts[i] }))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || +new Date(b.createdAt) - +new Date(a.createdAt));
  return (<><PageHero eyebrow="Professional community" title="Community" lead="Moderated conversations on pharmacotherapy, safety and practice." /><CommunityBoard threads={threads} signedIn={!!u} /></>);
}
