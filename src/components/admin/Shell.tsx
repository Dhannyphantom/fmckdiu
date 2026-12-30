"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { LayoutDashboard, Inbox, FileText, Users, Mail, BarChart3, Settings, ScrollText, Search, Plus, SlidersHorizontal, Library, MessagesSquare, LogOut, Moon, Sun, Globe } from "lucide-react";
import { TLink } from "@/components/motion/TLink";
import { useTheme } from "@/components/motion/Providers";
import { PharmaScene } from "@/components/motion/Pharma";
import { api } from "@/lib/client";
import { ROLE_LABELS, type Role, type Perm } from "@/lib/rbac";

type Item = { l: string; h: string; p?: Perm };
type Link_ = Item & { i: React.ElementType; tabs?: Item[] };
const view = (l: string, v: string, p: Perm = "enquiry:view"): Item => ({ l, h: `/admin/enquiries?view=${v}`, p });
const GROUPS: { g: string; items: Link_[] }[] = [
  { g: "Daily work", items: [
    { l: "Home", h: "/admin", i: LayoutDashboard },
    { l: "Questions", h: "/admin/enquiries", p: "enquiry:view", i: Inbox, tabs: [{ l: "All", h: "/admin/enquiries" }, view("New", "new", "enquiry:triage"), view("Urgent", "urgent"), view("Mine", "mine"), view("Research", "research", "enquiry:research"), view("Review", "review"), view("Awaiting", "awaiting"), view("Done", "done")] },
  ] },
  { g: "Writing", items: [
    { l: "Articles", h: "/admin/content", p: "content:write", i: FileText, tabs: [{ l: "All", h: "/admin/content" }, { l: "Create new", h: "/admin/content/new" }, { l: "In review", h: "/admin/content?status=in-review" }, { l: "Scheduled", h: "/admin/content?status=scheduled" }, { l: "Bulletins", h: "/admin/content?type=bulletin" }, { l: "Newsletters", h: "/admin/content?type=newsletter" }] },
    { l: "FAQs", h: "/admin/library", p: "content:write", i: Library },
  ] },
  { g: "People", items: [
    { l: "Community", h: "/admin/community", p: "community:moderate", i: MessagesSquare },
    { l: "Staff & users", h: "/admin/users", p: "users:view", i: Users },
    { l: "Subscribers", h: "/admin/communications", p: "comms:manage", i: Mail },
  ] },
  { g: "Manage", items: [
    { l: "Reports", h: "/admin/reports", p: "reports:view", i: BarChart3 },
    { l: "Settings", h: "/admin/settings", p: "settings:manage", i: Settings },
    { l: "Activity history", h: "/admin/audit", p: "audit:view", i: ScrollText },
  ] },
];

export function AdminShell({ user, perms, children }: { user: { name: string; roles: string[] }; perms: string[]; children: React.ReactNode }) {
  const path = usePathname(); const query = useSearchParams().toString(); const router = useRouter(); const { dark, toggle } = useTheme();
  const [filters, setFilters] = useState(false); const [open, setOpen] = useState(false); const [q, setQ] = useState("");
  const can = (i: Item) => !i.p || perms.includes(i.p);
  const groups = GROUPS.map((g) => ({ ...g, items: g.items.filter(can) })).filter((g) => g.items.length);
  const links = groups.flatMap((g) => g.items);
  const section = links.find((l) => (l.h === "/admin" ? path === l.h : path.startsWith(l.h)));
  const full = query ? `${path}?${query}` : path;
  const every = links.flatMap((l) => [l, ...(l.tabs?.filter((t) => can(t) && t.h !== l.h).map((t) => ({ l: `${l.l}: ${t.l}`, h: t.h })) ?? [])]);
  const hits = every.filter((e) => e.l.toLowerCase().includes(q.trim().toLowerCase()));
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setOpen((o) => !o); } if (e.key === "Escape") setOpen(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  useEffect(() => { setOpen(false); setQ(""); }, [full]);
  const icon = "flex h-10 w-10 items-center justify-center rounded-full border bg-surface";
  return (
    <MotionConfig reducedMotion="user">
      <div className={`${filters ? "show-filters " : ""}admin min-h-screen pb-24 lg:grid lg:grid-cols-[232px_1fr] lg:pb-0`}>
        <aside className="sticky top-0 hidden h-screen flex-col gap-5 overflow-y-auto rounded-r-[32px] bg-[#04201a] p-4 text-white lg:flex" data-lenis-prevent>
          <TLink href="/admin" className="flex items-center gap-3"><img src="/fmck-logo.png" alt="" className="h-11 w-11 rounded-full bg-white p-0.5" /><b className="font-display">DIU Console</b></TLink>
          <nav aria-label="Admin" className="flex flex-col gap-4">
            {groups.map((g) => (<div key={g.g}><p className="mb-1 px-3 text-xs font-bold text-[#72d9a8]">{g.g}</p>
              {g.items.map((l) => { const on = l === section; return (
                <motion.div key={l.h} whileHover={{ x: 5 }}><TLink href={l.h} className={`relative flex items-center gap-3 rounded-full px-3 py-2.5 text-sm font-semibold ${on ? "text-[#04201a]" : "text-white/75"}`}>
                  {on && <motion.span layoutId="adm-active" className="absolute inset-0 rounded-full bg-[#f5b931]" />}<l.i size={17} className="relative" /><span className="relative">{l.l}</span>
                </TLink></motion.div>); })}
            </div>))}
          </nav>
        </aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex items-center gap-2 border-b bg-bg/90 px-4 py-3 backdrop-blur lg:px-8">
            <button onClick={() => setOpen(true)} className="flex min-w-0 max-w-sm flex-1 items-center gap-3 rounded-full border-2 bg-surface px-4 py-2.5 text-sm text-ink-3"><Search size={16} /><span className="truncate">Find a page or question</span><kbd className="ml-auto hidden text-xs sm:block">Ctrl K</kbd></button>
            <div className="ml-auto flex items-center gap-2">
              <TLink href="/" aria-label="View site" className={icon}><Globe size={16} /></TLink>
              <button onClick={toggle} aria-label="Toggle dark mode" className={icon}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
              <div className="hidden text-right text-xs leading-tight md:block"><b>{user.name}</b><span className="block text-ink-3">{user.roles.map((r) => ROLE_LABELS[r as Role] ?? r).join(", ")}</span></div>
              <button aria-label="Sign out" onClick={async () => { await api("/api/auth/logout", { method: "POST", body: {} }); window.location.href = "/login"; }} className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white"><LogOut size={16} /></button>
            </div>
          </header>
          <main id="main" className="p-4 lg:p-8" onClick={(e) => { const t = e.target as HTMLElement; if (t.closest("a,button,input,select,textarea,label,summary")) return; const links = t.closest("tbody tr, li")?.querySelectorAll<HTMLAnchorElement>("a[href]"); if (links?.length === 1) links[0].click(); }}>
            {(section?.tabs || path === "/admin/enquiries") && <button aria-expanded={filters} onClick={() => setFilters(!filters)} className="mb-4 flex items-center gap-2 rounded-full border-2 bg-surface px-4 py-2 text-sm font-bold"><SlidersHorizontal size={15} />Filters{query && <span className="h-2 w-2 rounded-full bg-[#f5b931]" aria-label="active" />}</button>}
            {filters && section?.tabs && <div className="mb-6 flex flex-wrap gap-2">{section.tabs.filter(can).map((t) => <TLink key={t.h} href={t.h} className={`relative rounded-full border-2 px-4 py-2 text-sm font-bold ${full === t.h ? "border-transparent text-white" : "bg-surface text-ink-2"}`}>{full === t.h && <motion.span layoutId="adm-tab" className="absolute -inset-0.5 rounded-full bg-primary" />}<span className="relative flex items-center gap-1">{t.h.endsWith("/new") && <Plus size={14} />}{t.l}</span></TLink>)}</div>}
            {path === "/admin" && (
              <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mb-8 overflow-hidden rounded-[32px] bg-[#04201a] p-6 text-white sm:p-8">
                <div className="flex items-center justify-between gap-6"><div><p className="h-display text-3xl sm:text-4xl">Welcome, {user.name.replace(/ \(sample\)/, "")}</p><p className="mt-2 text-white/70">Pick up where the unit needs you.</p></div><div className="hidden w-56 shrink-0 xl:block"><PharmaScene /></div></div>
                <p className="mt-6 font-bold">What would you like to do?</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">{([["Answer a question", "See what people have asked", "/admin/enquiries", "enquiry:view", Inbox], ["Write an article", "Share advice with the public", "/admin/content/new", "content:write", FileText], ["Add a common question", "Save an answer people can reuse", "/admin/library", "content:write", Library], ["Check discussions", "Keep the community safe", "/admin/community", "community:moderate", MessagesSquare]] as const).filter((t) => perms.includes(t[3])).map(([label, help, href, , Glyph], i) => <motion.div key={href} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.08 }} whileHover={{ y: -5 }}><TLink href={href} className="block rounded-3xl"><span className="flex items-center gap-4 rounded-3xl p-5 text-[#04201a]" style={{ background: ["#f5b931", "#4ade80", "#fb7185", "#60a5fa"][i] }}><Glyph size={32} /><span><b className="block text-lg">{label}</b><span className="text-sm">{help}</span></span></span></TLink></motion.div>)}</div>
              </motion.section>)}
            {children}
          </main>
        </div>
        <nav aria-label="Quick menu" className="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-full bg-[#04201a] p-2 text-white shadow-2xl lg:hidden">
          {links.slice(0, 4).map((l) => <TLink key={l.h} href={l.h} aria-label={l.l} className={`grid h-12 w-12 place-items-center rounded-full ${l === section ? "bg-[#f5b931] text-[#04201a]" : ""}`}><l.i size={20} /></TLink>)}
          <button aria-label="All sections" onClick={() => setOpen(true)} className="grid h-12 w-12 place-items-center rounded-full"><Search size={20} /></button>
        </nav>
        <AnimatePresence>{open && (
          <motion.div className="fixed inset-0 z-[90] bg-black/50 p-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div role="dialog" aria-label="Jump to" initial={{ y: -30, scale: 0.95 }} animate={{ y: 0, scale: 1 }} onClick={(e) => e.stopPropagation()} className="mx-auto max-w-lg rounded-[28px] bg-surface p-3 shadow-2xl">
              <form onSubmit={(e) => { e.preventDefault(); if (hits[0]) router.push(hits[0].h); else if (q.trim() && perms.includes("enquiry:view")) window.location.href = `/admin/enquiries?q=${encodeURIComponent(q)}`; setOpen(false); }}><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} className="input" aria-label="Find a page or enquiry" placeholder="Page name, or enquiry reference then Enter" /></form>
              <ul className="mt-2 max-h-[50vh] overflow-y-auto" data-lenis-prevent>{hits.map((h) => <li key={h.h}><TLink href={h.h} className="block rounded-full px-4 py-2.5 text-sm font-semibold hover:bg-primary-tint">{h.l}</TLink></li>)}</ul>
            </motion.div>
          </motion.div>)}</AnimatePresence>
      </div>
    </MotionConfig>
  );
}
