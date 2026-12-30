import { pageMeta } from "@/lib/seo";
import { ProsePage } from "@/components/ui/Prose";
import { getSettings } from "@/lib/settings";
export const metadata = pageMeta("/disclaimer", "Medical Disclaimer", "The limits of the information provided on this website.");
export default async function Page() {
  const s = await getSettings();
  return <ProsePage eyebrow="Legal" title="Disclaimer"><p>{s.disclaimer}</p><p><b>{s.escalationText}</b></p><p>Sample content is clearly labelled and must be replaced with approved content before launch.</p></ProsePage>;
}
