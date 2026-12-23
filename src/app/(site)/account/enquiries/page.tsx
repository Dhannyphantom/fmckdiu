import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TLink } from "@/components/motion/TLink";
import { Button } from "@/components/ui/Button";
import { fmtDate } from "@/lib/format";
import { Stagger, Item } from "@/components/motion/Reveal";
export const dynamic = "force-dynamic";
export default async function Page() {
  const u = (await getUser())!;
  const enq = await db.find("enquiries", { requesterId: u.id }, { sort: { createdAt: -1 } });
  return (
    <div><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl font-extrabold">My enquiries</h2><Button href="/ask-the-diu" size="sm">New enquiry</Button></div>
      {!enq.length && <p className="card p-8 text-center text-ink-2">No enquiries yet.</p>}
      <Stagger className="flex flex-col gap-3">{enq.map((e) => <Item key={e._id}><TLink href={`/account/enquiries/${e._id}`} className="card flex flex-wrap items-center justify-between gap-3 p-5 transition-transform hover:-translate-y-0.5"><span><b>{e.reference}</b><span className="block text-sm text-ink-2">{e.drug}</span><span className="text-xs text-ink-3">{fmtDate(e.createdAt)}</span></span><StatusBadge status={["In research", "Draft response", "Under review", "Approved"].includes(e.status) ? "In progress" : e.status} /></TLink></Item>)}</Stagger></div>
  );
}
