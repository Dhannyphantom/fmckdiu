"use client";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { LayoutDashboard, FileText, Bookmark, User } from "lucide-react";
import { TLink } from "@/components/motion/TLink";

export function AccountNav() {
  const p = usePathname();
  const items = [[LayoutDashboard, "Overview", "/account"], [FileText, "My enquiries", "/account/enquiries"], [Bookmark, "Saved", "/account/saved"], [User, "Profile & verification", "/account/profile"]] as const;
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Account">
      {items.map(([I, l, h]) => { const on = h === "/account" ? p === h : p.startsWith(h); return (
        <TLink key={h} href={h} className={`relative flex items-center gap-2.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold ${on ? "text-primary" : "text-ink-2 hover:text-ink"}`}>
          {on && <motion.span layoutId="acct" className="absolute inset-0 rounded-xl bg-primary-tint" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}<I size={16} className="relative" /><span className="relative">{l}</span>
        </TLink>); })}
    </nav>
  );
}
