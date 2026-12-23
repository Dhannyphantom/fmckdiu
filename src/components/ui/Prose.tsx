import { PageHero } from "./PageHero";
import { Reveal } from "@/components/motion/Reveal";
export function ProsePage({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children: React.ReactNode }) {
  return (<><PageHero eyebrow={eyebrow} title={title} lead={lead} /><div className="wrap max-w-3xl pb-10 pt-6"><Reveal><div className="prose-diu">{children}</div></Reveal></div></>);
}
