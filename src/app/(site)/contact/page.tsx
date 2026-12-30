import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { ContactForm } from "@/components/ui/ContactForm";
import { getSettings } from "@/lib/settings";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
export const metadata = pageMeta("/contact", "Contact the Drug Information Unit", "How to reach the Drug Information Unit at Federal Medical Centre Keffi.");
export default async function Page() {
  const s = await getSettings();
  return (<><PageHero eyebrow="Contact" title="Get in touch" lead="Service hours, location and a form for general feedback." />
    <div className="wrap grid gap-8 pb-10 pt-6 lg:grid-cols-2"><div className="card h-fit space-y-4 p-6 text-sm">{[[MapPin, s.address], [Mail, s.contactEmail], [Phone, s.contactPhone], [Clock, s.serviceHours]].map(([I, t]) => { const Ic = I as React.ElementType; return <p key={t as string} className="flex gap-3"><Ic size={18} className="mt-0.5 shrink-0 text-teal" />{t as string}</p>; })}<p className="rounded-xl bg-[var(--bad-tint)] p-3 text-xs text-bad">{s.escalationText}</p></div><ContactForm /></div></>);
}
