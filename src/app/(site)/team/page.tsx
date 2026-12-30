import { pageMeta } from "@/lib/seo";
import { db } from "@/lib/db";
import { TeamShow } from "@/components/ui/TeamShow";
import { px } from "@/lib/images";
export const metadata = pageMeta("/team", "Our Pharmacy Team", "Meet the team behind the Drug Information Unit at FMC Keffi.");
export const dynamic = "force-dynamic";
const STAND_INS = ["19471013", "8657372", "19471014", "4492093", "19471015", "5934413", "19471016", "3850672"];
export default async function Page() {
  const team = await db.find("users", { team: true, status: "active" });
  // Only public fields go to the browser. A member's own https "photo" replaces the stand-in.
  return <TeamShow team={team.map((m, i) => { const own = typeof m.photo === "string" && m.photo.startsWith("https://"); return { id: m._id, name: m.name as string, title: (m.title ?? "") as string, photo: own ? (m.photo as string) : px(STAND_INS[i % STAND_INS.length], 900), standIn: !own }; })} />;
}
