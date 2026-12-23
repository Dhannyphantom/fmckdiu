import { TLink } from "@/components/motion/TLink";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { SubscribeBox } from "@/components/home/SubscribeBox";

export default async function Footer() {
  const s = await getSettings();
  const cols = [
    ["Explore", [["About the DIU", "/about"], ["Drug library", "/drug-information"], ["Publications", "/publications"], ["Drug safety bulletins", "/drug-alerts"], ["Community", "/community"]]],
    ["Services", [["Ask the DIU", "/ask-the-diu"], ["Track an enquiry", "/track-request"], ["FAQs", "/faq"], ["Resources", "/resources"], ["Our team", "/team"]]],
    ["Legal", [["Privacy notice", "/privacy"], ["Terms of use", "/terms"], ["Disclaimer", "/disclaimer"], ["Community guidelines", "/community/guidelines"], ["Contact", "/contact"]]],
  ] as const;
  return (
    <footer data-nav="dark" className="relative mt-10 overflow-hidden bg-navy text-white">
      <div className="wrap relative z-10 py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <p className="font-display text-3xl font-extrabold leading-tight">Knowledge. Evidence.<br />Better medication use.</p>
            <p className="mt-4 max-w-sm text-sm text-white/65">A professional pharmaceutical information and medication safety resource from the Drug Information Unit, Federal Medical Centre, Keffi.</p>
            <ul className="mt-6 space-y-2.5 text-sm text-white/75">
              <li className="flex gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0 text-teal" />{s.address}</li>
              <li className="flex gap-2.5"><Mail size={16} className="shrink-0 text-teal" />{s.contactEmail}</li>
              <li className="flex gap-2.5"><Phone size={16} className="shrink-0 text-teal" />{s.contactPhone}</li>
            </ul>
          </div>
          <div className="grid gap-10 sm:grid-cols-4">
            {cols.map(([t, links]) => (
              <div key={t}><p className="text-sm font-bold">{t}</p><ul className="mt-3 space-y-2 text-sm text-white/65">{links.map(([l, h]) => <li key={h}><TLink href={h} className="transition-colors hover:text-white">{l}</TLink></li>)}</ul></div>
            ))}
            <div className="sm:col-span-1"><p className="text-sm font-bold">Stay informed</p><SubscribeBox compact /></div>
          </div>
        </div>
        <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-4 text-[12.5px] leading-relaxed text-white/65">
          <b className="text-white">Not an emergency service.</b> {s.escalationText} {s.disclaimer}
        </div>
        <p className="mt-6 text-xs text-white/45">© {new Date().getFullYear()} Drug Information Unit, Federal Medical Centre, Keffi. Branding and official statements are subject to institutional approval.</p>
      </div>
    </footer>
  );
}
