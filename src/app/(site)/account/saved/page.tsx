import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { TLink } from "@/components/motion/TLink";
import { Cover } from "@/components/ui/Cover";
import { hrefOf, type Pub } from "@/components/ui/PubCards";
export const dynamic = "force-dynamic";
export default async function Page() {
  const u = (await getUser())!;
  const bm = await db.find("bookmarks", { userId: u.id, targetType: "publication" });
  const pubs = (await Promise.all(bm.map((b) => db.get("publications", b.targetId)))).filter(Boolean);
  return (<div><h2 className="mb-5 font-display text-2xl font-extrabold">Saved resources</h2>{!pubs.length && <p className="card p-8 text-center text-ink-2">Nothing saved yet. Use the Save button on any publication.</p>}<div className="grid gap-4 sm:grid-cols-2">{pubs.map((p) => <TLink key={p!._id} href={hrefOf({ ...p!, slug: p!.slug, type: p!.type } as unknown as Pub)} className="card flex items-center gap-4 p-3 transition-transform hover:-translate-y-0.5"><Cover type={p!.type} theme={p!.coverTheme} className="h-16 w-16 shrink-0 rounded-xl" /><b className="text-sm">{p!.title}</b></TLink>)}</div></div>);
}
