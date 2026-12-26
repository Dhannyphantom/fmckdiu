import { TLink } from "@/components/motion/TLink";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { SubscribeBox } from "@/components/home/SubscribeBox";

export default async function Footer() {
  const s = await getSettings();
  const cols = [
    ["Explore", [["About the DIU", "/about"], ["Publications", "/publications"], ["Drug safety bulletins", "/drug-alerts"], ["Community", "/community"]]],
    ["Services", [["Ask the DIU", "/ask-the-diu"], ["Track an enquiry", "/track-request"], ["FAQs", "/faq"], ["Resources", "/resources"], ["Our team", "/team"]]],
    ["Legal", [["Privacy notice", "/privacy"], ["Terms of use", "/terms"], ["Disclaimer", "/disclaimer"], ["Community guidelines", "/community/guidelines"], ["Contact", "/contact"]]],
  ] as const;
  return (
    <footer data-nav="dark" className="relative mt-10 overflow-hidden bg-navy text-white">
      <div className="wrap relative z-10 py-20">
        <div className="grid items-center gap-8 border-b border-white/10 pb-14 md:grid-cols-2">
          <p className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Knowledge. Evidence.<br />Better medication use.</p>
          <div className="w-full max-w-md md:justify-self-end"><p className="font-bold">Get DIU publications by email</p><SubscribeBox compact /></div>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-14 md:grid-cols-3">
          {cols.map(([t, links]) => (
            <div key={t} className="last:col-span-2 md:last:col-span-1"><p className="font-bold">{t}</p><ul className="mt-5 space-y-3.5 text-[15px] text-white/70">{links.map(([l, h]) => <li key={h}><TLink href={h} className="transition-colors hover:text-white">{l}</TLink></li>)}</ul></div>
          ))}
        </div>
        <ul className="flex flex-col gap-4 border-y border-white/10 py-7 text-sm text-white/75 lg:flex-row lg:justify-between">
          <li className="flex gap-2.5"><MapPin size={18} className="shrink-0 text-teal" />{s.address}</li>
          <li className="flex gap-2.5 break-all"><Mail size={18} className="shrink-0 text-teal" />{s.contactEmail}</li>
          <li className="flex gap-2.5"><Phone size={18} className="shrink-0 text-teal" />{s.contactPhone}</li>
        </ul>
        <p className="mt-10 max-w-3xl text-[13px] leading-relaxed text-white/65"><b className="text-white">Not an emergency service.</b> {s.escalationText} {s.disclaimer}</p>
        <p className="mt-5 text-xs text-white/45">© {new Date().getFullYear()} Drug Information Unit, Federal Medical Centre, Keffi. Branding and official statements are subject to institutional approval.</p>
      </div>
    </footer>
  );
}
