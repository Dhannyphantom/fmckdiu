import { pageMeta } from "@/lib/seo";
import { ProsePage } from "@/components/ui/Prose";
export const metadata = pageMeta("/terms", "Terms of Use", "Terms for using the FMCKDIU website and services.");
export default function Page() {
  return (<ProsePage eyebrow="Legal" title="Terms of use" lead="DRAFT for approval by FMC Keffi before launch.">
    <h2>Using the service</h2><p>The DIU provides educational drug information. It is not an emergency service and does not replace clinical assessment.</p>
    <h2>Your responsibilities</h2><p>Provide accurate information, avoid patient-identifiable details, and follow the community guidelines. Accounts that break the rules may be restricted.</p>
    <h2>Content</h2><p>Comments are user-generated and do not represent FMC Keffi or the DIU. A verified badge confirms a credential check, not an official position.</p>
  </ProsePage>);
}
