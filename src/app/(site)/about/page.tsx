import { pageMeta } from "@/lib/seo";
import { ProsePage } from "@/components/ui/Prose";
import { getSettings } from "@/lib/settings";
import { Button } from "@/components/ui/Button";
import { Stagger, Item } from "@/components/motion/Reveal";
export const metadata = pageMeta("/about", "About the Drug Information Unit", "Who we are and how the Drug Information Unit at FMC Keffi supports safe medicine use.");
export default async function Page() {
  const s = await getSettings();
  return (
    <ProsePage eyebrow="About" title="About the Drug Information Unit" lead="A trusted source of independent medicine information for the hospital and the communities it serves.">
      <h2>Mandate</h2><p>The DIU is part of the Pharmacy Department of Federal Medical Centre, Keffi. We answer medicine-related questions with searched, appraised and reviewed evidence, publish medication-safety information, and support rational medicine use.</p>
      <h2>What we do</h2>
      <Stagger className="not-prose my-4 grid gap-3 sm:grid-cols-2">{["Answer structured drug information enquiries", "Publish articles, newsletters and safety bulletins", "Support pharmacovigilance and medication-error reporting", "Host a moderated professional community"].map((t) => <Item key={t}><div className="card p-4 text-sm font-semibold text-ink">{t}</div></Item>)}</Stagger>
      <h2>Mission and vision</h2><p><b>Mission:</b> to provide accurate, timely, unbiased and referenced drug information that improves patient care. <b>Vision:</b> better medication use across our community.</p>
      <h2>Service hours</h2><p>{s.serviceHours}</p><p>{s.responseGuidance}</p>
      <h2>Important</h2><p>{s.escalationText}</p>
      <div className="mt-6"><Button href="/ask-the-diu" arrow>Ask a drug question</Button></div>
    </ProsePage>
  );
}
