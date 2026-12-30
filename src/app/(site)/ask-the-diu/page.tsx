import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { AskFlows } from "@/components/ui/AskFlows";
import { getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { db } from "@/lib/db";

export const metadata = pageMeta("/ask-the-diu", "Ask a Pharmacist about Medicines", "Send a medicine question to the Drug Information Unit, FMC Keffi, and track your answer.");
export const dynamic = "force-dynamic";

export default async function Page() {
  const [u, s] = await Promise.all([getUser(), getSettings()]);
  const full = u ? await db.get("users", u.id) : null;
  return (
    <>
      <PageHero eyebrow="Drug Information Request" title="Ask the DIU" lead="A guided seven-step form so our pharmacists get exactly what they need to answer well." />
      <div className="wrap pb-10 pt-6"><AskFlows signedIn={!!u} allowGuest={s.allowGuestEnquiries} escalation={s.escalationText} guidance={s.responseGuidance} defaults={{ name: u?.name ?? "", email: u?.email ?? "", category: full?.designation ?? "Pharmacist", institution: full?.institution ?? "" }} /></div>
    </>
  );
}
