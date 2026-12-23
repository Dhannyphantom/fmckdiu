import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TLink } from "@/components/motion/TLink";
import { fmtDate } from "@/lib/format";
import { Stagger, Item } from "@/components/motion/Reveal";
export const dynamic = "force-dynamic";
export default async function Page() {
  const u = (await getUser())!;
  const [enq, bm, me] = await Promise.all([db.find("enquiries", { requesterId: u.id }, { sort: { createdAt: -1 } }), db.count("bookmarks", { userId: u.id }), db.get("users", u.id)]);
  return (
    <Stagger className="flex flex-col gap-6">
      <Item className="grid gap-4 sm:grid-cols-3">{[["Enquiries", enq.length], ["Awaiting your reply", enq.filter((e) => e.status === "Awaiting requester").length], ["Saved items", bm]].map(([k, v]) => <div key={k as string} className="card p-5"><p className="font-display text-4xl font-extrabold text-primary">{v}</p><p className="text-sm text-ink-2">{k}</p></div>)}</Item>
      {me?.verificationStatus !== "verified" && <Item className="card flex flex-wrap items-center justify-between gap-3 bg-primary-tint p-5"><p className="text-sm"><b>Healthcare professional?</b> Request verification to show a verified badge in the community.</p><Button href="/account/profile" size="sm" variant="soft">Request verification</Button></Item>}
      <Item className="card p-5"><div className="mb-3 flex items-center justify-between"><h2 className="font-display text-xl font-extrabold">Recent enquiries</h2><Button href="/ask-the-diu" size="sm">New enquiry</Button></div>
        {!enq.length && <p className="text-sm text-ink-2">You have not submitted an enquiry yet.</p>}
        <ul className="divide-y">{enq.slice(0, 5).map((e) => <li key={e._id}><TLink href={`/account/enquiries/${e._id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-primary"><span><b className="text-sm">{e.reference}</b><span className="block text-xs text-ink-3">{e.drug} · {fmtDate(e.createdAt)}</span></span><StatusBadge status={["In research", "Draft response", "Under review", "Approved"].includes(e.status) ? "In progress" : e.status} /></TLink></li>)}</ul></Item>
    </Stagger>
  );
}
