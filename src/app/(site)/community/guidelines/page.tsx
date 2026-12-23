import type { Metadata } from "next";
import { ProsePage } from "@/components/ui/Prose";
export const metadata: Metadata = { title: "Community guidelines" };
export default function Page() {
  return (<ProsePage eyebrow="Community" title="Community guidelines">
    <ul><li>Be respectful and constructive.</li><li>Never post patient-identifiable information.</li><li>Do not give individualised medical advice. Share evidence and sources.</li><li>No spam, harassment or misinformation.</li><li>Use <b>Report</b> if something is unsafe. Moderators act under a documented policy and log every decision.</li><li>If you disagree with a decision, appeal through the Contact page.</li></ul>
    <p>Comments are user-generated and are not official DIU positions. A verified badge shows a credential check only.</p>
  </ProsePage>);
}
