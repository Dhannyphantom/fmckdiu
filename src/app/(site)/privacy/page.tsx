import { pageMeta } from "@/lib/seo";
import { ProsePage } from "@/components/ui/Prose";
export const metadata = pageMeta("/privacy", "Privacy Notice", "How the Drug Information Unit handles your information.");
export default function Page() {
  return (<ProsePage eyebrow="Legal" title="Privacy notice" lead="DRAFT for approval by the hospital's authorised privacy and legal personnel before launch.">
    <h2>What we collect</h2><p>Account details (name, email, designation, institution), the content of your enquiries and messages, and basic usage logs. We ask you not to include patient names, hospital numbers or identifying images.</p>
    <h2>Why we collect it</h2><p>To answer your enquiry, keep a traceable clinical record of the response, send service notifications you agreed to, moderate the community and measure service performance using aggregated data.</p>
    <h2>Who can see it</h2><p>Only authorised DIU staff, according to their role. Responses are private by default. Public knowledge articles are created only from de-identified, approved answers.</p>
    <h2>Retention and your rights</h2><p>Retention periods, access, correction and deletion requests are handled under the Nigeria Data Protection Act 2023 and hospital policy. Contact the DIU to exercise your rights.</p>
    <h2>Security</h2><p>Role-based access, audit logs, encrypted transport and rate-limited public forms. Verification documents are visible only to authorised verifiers.</p>
  </ProsePage>);
}
