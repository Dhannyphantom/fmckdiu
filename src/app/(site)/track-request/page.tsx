import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { TrackForm } from "@/components/ui/TrackForm";
export const metadata = pageMeta("/track-request", "Track request", "Your Drug Information Unit account.", false);
export default async function Page({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const sp = await searchParams;
  return (<><PageHero eyebrow="Enquiry tracking" title="Track your enquiry" lead="Enter your reference number and the email you used. Signed-in users can see everything under My enquiries." /><div className="wrap pb-10 pt-6"><TrackForm initialRef={sp.ref ?? ""} /></div></>);
}
