import { pageMeta } from "@/lib/seo";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { AccountHome } from "@/components/ui/AccountHome";
export const dynamic = "force-dynamic";
export default async function Page() {
  const u = (await getUser())!;
  const [enq, bm, me] = await Promise.all([db.find("enquiries", { requesterId: u.id }, { sort: { createdAt: -1 } }), db.count("bookmarks", { userId: u.id }), db.get("users", u.id)]);
  return <AccountHome verified={me?.verificationStatus === "verified"} saved={bm} waiting={enq.filter((e) => e.status === "Awaiting requester").length} total={enq.length}
    recent={enq.slice(0, 5).map((e) => ({ id: e._id, reference: e.reference as string, drug: (e.drug ?? "") as string, status: e.status as string, date: fmtDate(e.createdAt) }))} />;
}

export const metadata = pageMeta("/account", "Account", "Your Drug Information Unit account.", false);
