"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { LayoutDashboard, Inbox, FlaskConical, FileText, Users, Mail, BarChart3, Settings, ScrollText, Menu, X, Library, MessagesSquare, LogOut, Moon, Sun, Globe, ChevronRight } from "lucide-react";
import { TLink } from "@/components/motion/TLink";
import { useTheme } from "@/components/motion/Providers";
import { api } from "@/lib/client";
import { ROLE_LABELS, type Role, type Perm } from "@/lib/rbac";

type Item = { l: string; h: string; p?: Perm };
const GROUPS: { g: string; icon: React.ElementType; items: Item[] }[] = [
  { g: "Overview", icon: LayoutDashboard, items: [{ l: "Dashboard", h: "/admin" }] },
  { g: "Drug enquiries", icon: Inbox, items: [
    { l: "All enquiries", h: "/admin/enquiries", p: "enquiry:view" }, { l: "New / pending", h: "/admin/enquiries?view=new", p: "enquiry:triage" }, { l: "Urgent", h: "/admin/enquiries?view=urgent", p: "enquiry:view" },
    { l: "Assigned to me", h: "/admin/enquiries?view=mine", p: "enquiry:view" }, { l: "Awaiting requester", h: "/admin/enquiries?view=awaiting", p: "enquiry:view" }, { l: "Under review", h: "/admin/enquiries?view=review", p: "enquiry:view" }, { l: "Responded / closed", h: "/admin/enquiries?view=done", p: "enquiry:view" } ] },
  { g: "Research & responses", icon: FlaskConical, items: [{ l: "Research workspace", h: "/admin/enquiries?view=research", p: "enquiry:research" }, { l: "Review queue", h: "/admin/enquiries?view=review", p: "enquiry:review" }] },
  { g: "Content", icon: FileText, items: [{ l: "All publications", h: "/admin/content", p: "content:write" }, { l: "Create publication", h: "/admin/content/new", p: "content:write" }, { l: "Editorial review", h: "/admin/content?status=in-review", p: "content:write" }, { l: "Scheduled", h: "/admin/content?status=scheduled", p: "content:write" }, { l: "Safety bulletins", h: "/admin/content?type=bulletin", p: "content:write" }, { l: "Newsletters", h: "/admin/content?type=newsletter", p: "content:write" }] },
  { g: "Knowledge library", icon: Library, items: [{ l: "Drugs & FAQs", h: "/admin/library", p: "content:write" }] },
  { g: "Community", icon: MessagesSquare, items: [{ l: "Reports & moderation", h: "/admin/community", p: "community:moderate" }] },
  { g: "Users", icon: Users, items: [{ l: "Users & verification", h: "/admin/users", p: "users:view" }] },
  { g: "Communications", icon: Mail, items: [{ l: "Templates, subscribers, logs", h: "/admin/communications", p: "comms:manage" }] },
  { g: "Reports", icon: BarChart3, items: [{ l: "Analytics & exports", h: "/admin/reports", p: "reports:view" }] },
  { g: "System", icon: Settings, items: [{ l: "Settings", h: "/admin/settings", p: "settings:manage" }, { l: "Audit logs", h: "/admin/audit", p: "audit:view" }] },
];

export function AdminShell({ user, perms, children }: { user: { name: string; roles: string[] }; perms: string[]; children: React.ReactNode }) {
  const path = usePathname(); const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => { setOpen(false); setQ(window.location.search); }, [path]);
  const groups = GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => !i.p || perms.includes(i.p)) })).filter((g) => g.items.length);
  const here = (h: string) => { const [p, qs] = h.split("?"); return path === p && (qs ? q.includes(qs) : !q || h === "/admin" || !GROUPS.some((g) => g.items.some((i) => i.h.startsWith(p + "?") && q.includes(i.h.split("?")[1])))); };
  const nav = (
    <nav className="flex flex-col gap-5 p-4" aria-label="Admin" data-lenis-prevent>
      {groups.map((g) => (
        <div key={g.g}>
          <p className="mb-1.5 flex items-center gap-2 px-3 text-[11px] font-bold text-white/45"><g.icon size={13} />{g.g}</p>
          {g.items.map((i) => { const on = here(i.h); return (
            <TLink key={i.h} href={i.h} className={`relative flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${on ? "text-white" : "text-white/65 hover:text-white"}`}>
              {on && <motion.span layoutId="adm-active" className="absolute inset-0 rounded-xl bg-white/12" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <span className="relative">{i.l}</span>{on && <ChevronRight size={14} className="relative" />}
            </TLink>); })}
        </div>
      ))}
    </nav>
  );
  return (
    <div className="min-h-screen bg-bg-soft lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col overflow-y-auto bg-navy lg:flex" data-lenis-prevent>
        <TLink href="/admin" className="flex items-center gap-3 border-b border-white/10 p-5 text-white"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal"><svg width="18" height="18" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round"><circle cx="24" cy="24" r="5" /><path d="M24 6v10M24 32v10M6 24h10M32 24h10" /></svg></span><span><b className="font-display text-[15px]">DIU Console</b><span className="block text-[11px] text-white/50">FMC Keffi</span></span></TLink>
        {nav}
      </aside>
      <AnimatePresence>{open && (<><motion.div className="fixed inset-0 z-[80] bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} /><motion.aside className="fixed inset-y-0 left-0 z-[90] w-72 overflow-y-auto bg-navy lg:hidden" initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: "spring", stiffness: 340, damping: 34 }}><div className="flex justify-end p-3"><button aria-label="Close menu" onClick={() => setOpen(false)} className="text-white"><X /></button></div>{nav}</motion.aside></>)}</AnimatePresence>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-bg/85 px-4 py-3 backdrop-blur lg:px-8">
          <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
          <form className="relative max-w-md flex-1" onSubmit={(e) => { e.preventDefault(); if (search.trim()) window.location.href = `/admin/enquiries?q=${encodeURIComponent(search)}`; }}><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search enquiries by reference, drug, requester…" aria-label="Global admin search" className="input rounded-full py-2 text-[13px]" /></form>
          <div className="ml-auto flex items-center gap-2">
            <TLink href="/" className="hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold sm:flex"><Globe size={13} />View site</TLink>
            <button onClick={toggle} aria-label="Toggle dark mode" className="flex h-9 w-9 items-center justify-center rounded-full border">{dark ? <Sun size={15} /> : <Moon size={15} />}</button>
            <div className="hidden text-right text-xs leading-tight sm:block"><b>{user.name}</b><span className="block text-ink-3">{user.roles.map((r) => ROLE_LABELS[r as Role] ?? r).join(", ")}</span></div>
            <button aria-label="Sign out" onClick={async () => { await api("/api/auth/logout", { method: "POST", body: {} }); window.location.href = "/login"; }} className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white"><LogOut size={15} /></button>
          </div>
        </header>
        <main id="main" className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
