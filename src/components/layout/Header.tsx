"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, Menu, X, Moon, Sun, User, LogOut, LayoutDashboard, FileText, Bookmark, ArrowUpRight, LogIn, UserPlus, Bell } from "lucide-react";
import { TLink } from "@/components/motion/TLink";
import { useTheme, useTransitionNav, useToast } from "@/components/motion/Providers";
import { api, useFetch, ago } from "@/lib/client";
import { Modal } from "@/components/ui/Modal";

type U = { id: string; name: string; roles: string[]; verified: boolean } | null;
const NAV = [
  { label: "Home", href: "/" }, { label: "Drug library", href: "/drug-information" }, { label: "Publications", href: "/publications" },
  { label: "Community", href: "/community" }, { label: "Contact", href: "/contact" },
];

/* ---------- search ---------- */
type SR = { drugs: { slug: string; name: string; brands: string[]; drugClass: string }[]; publications: { slug: string; title: string; type: string }[]; faqs: { id: string; question: string }[] };
function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const go = useTransitionNav();
  const [q, setQ] = useState(""); const [r, setR] = useState<SR | null>(null);
  useEffect(() => {
    if (q.trim().length < 2) { setR(null); return; }
    const t = setTimeout(() => api<SR>(`/api/search?q=${encodeURIComponent(q)}`).then(setR).catch(() => {}), 160);
    return () => clearTimeout(t);
  }, [q]);
  const nav = (h: string) => { onClose(); go(h); };
  const Row = ({ t, s, h }: { t: string; s: string; h: string }) => <button onClick={() => nav(h)} className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-2"><span><span className="block text-sm font-semibold">{t}</span><span className="block text-xs capitalize text-ink-3">{s}</span></span><ArrowUpRight size={15} className="text-ink-3 opacity-0 transition-opacity group-hover:opacity-100" /></button>;
  return (
    <Modal open={open} onClose={onClose} title="Search">
      <div className="relative"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Medicines, brand names, publications…" className="input pl-10" aria-label="Search" /></div>
      <div className="mt-3 flex min-h-20 flex-col gap-3">
        {!r && <p className="px-1 text-xs text-ink-3">Only approved public content is searchable. Enquiries are never shown here.</p>}
        {r && !r.drugs.length && !r.publications.length && !r.faqs.length && <p className="py-6 text-center text-sm text-ink-3">No matches. <button className="font-semibold text-primary underline" onClick={() => nav("/ask-the-diu")}>Ask the DIU</button></p>}
        {r?.drugs.length ? <div><p className="mb-1 px-3 text-[11px] font-bold text-ink-3">Medicines</p>{r.drugs.map((d) => <Row key={d.slug} h={`/drug-information/${d.slug}`} t={d.name} s={d.drugClass} />)}</div> : null}
        {r?.publications.length ? <div><p className="mb-1 px-3 text-[11px] font-bold text-ink-3">Publications</p>{r.publications.map((p) => <Row key={p.slug} h={`/publications/${p.slug}`} t={p.title} s={p.type} />)}</div> : null}
        {r?.faqs.length ? <div><p className="mb-1 px-3 text-[11px] font-bold text-ink-3">FAQs</p>{r.faqs.map((f) => <Row key={f.id} h="/faq" t={f.question} s="FAQ" />)}</div> : null}
      </div>
    </Modal>
  );
}

/* ---------- account popover ---------- */
function AccountMenu({ user, onClose }: { user: U; onClose: () => void }) {
  const { dark, toggle } = useTheme(); const go = useTransitionNav(); const toast = useToast();
  const { data, reload } = useFetch<{ _id: string; title: string; readAt: string | null; link?: string; createdAt: string }[]>(user ? "/api/notifications" : null);
  const unread = (data ?? []).filter((n) => !n.readAt);
  const staff = user?.roles.some((r) => r !== "user");
  const item = (I: React.ElementType, l: string, h: string) => <button key={h} onClick={() => { onClose(); go(h); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors hover:bg-surface-2"><I size={15} className="text-ink-3" />{l}</button>;
  return (
    <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.16 }} className="card absolute right-0 top-full z-50 mt-2 w-64 origin-top-right p-1.5 text-ink" style={{ boxShadow: "0 24px 60px -20px rgba(0,0,0,.35)" }}>
      {user ? <div className="px-3 pb-2 pt-1.5"><p className="truncate text-sm font-bold">{user.name}</p><p className="text-xs text-ink-3">{user.verified ? "Verified professional" : "Registered user"}</p></div> : null}
      {user ? <>
        {item(LayoutDashboard, "Dashboard", "/account")}{item(FileText, "My enquiries", "/account/enquiries")}{item(Bookmark, "Saved", "/account/saved")}{item(User, "Profile & verification", "/account/profile")}{staff && item(LayoutDashboard, "Admin console", "/admin")}
        {unread.length > 0 && <div className="mx-1 my-1 rounded-xl bg-primary-tint p-2.5"><p className="flex items-center justify-between text-xs font-bold text-primary"><span className="flex items-center gap-1.5"><Bell size={13} />{unread.length} new</span><button onClick={async () => { await api("/api/notifications", { method: "PATCH", body: {} }); reload(); }} className="font-semibold underline">Mark read</button></p>{unread.slice(0, 2).map((n) => <button key={n._id} onClick={() => { onClose(); if (n.link) go(n.link); }} className="mt-1 block w-full truncate text-left text-xs text-ink-2 hover:text-ink">{n.title} · {ago(n.createdAt)}</button>)}</div>}
      </> : <>{item(LogIn, "Sign in", "/login")}{item(UserPlus, "Create account", "/register")}</>}
      <div className="my-1 h-px bg-line" />
      <button onClick={toggle} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium hover:bg-surface-2"><span className="flex items-center gap-2.5">{dark ? <Sun size={15} className="text-ink-3" /> : <Moon size={15} className="text-ink-3" />}{dark ? "Light mode" : "Dark mode"}</span><span className={`relative h-5 w-9 rounded-full transition-colors ${dark ? "bg-primary" : "bg-line"}`}><motion.span layout transition={{ type: "spring", stiffness: 600, damping: 32 }} className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow" style={{ left: dark ? 18 : 2 }} /></span></button>
      {user && <button onClick={async () => { await api("/api/auth/logout", { method: "POST", body: {} }); toast("Signed out"); window.location.href = "/"; }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-bad hover:bg-[var(--bad-tint)]"><LogOut size={15} />Sign out</button>}
    </motion.div>
  );
}

export default function Header({ user }: { user: U }) {
  const path = usePathname();
  const [tone, setTone] = useState<"light" | "dark">("light");
  const [hidden, setHidden] = useState(false);
  const [mobile, setMobile] = useState(false); const [search, setSearch] = useState(false); const [menu, setMenu] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null); const lastY = useRef(0); const raf = useRef(0);
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  /* Sample what is under the bar: any ancestor with data-nav="dark" flips the bar to its dark tone. */
  const sample = useCallback(() => {
    const bar = ref.current; if (!bar) return;
    const y = bar.getBoundingClientRect().bottom - 6;
    const els = document.elementsFromPoint(window.innerWidth / 2, Math.max(y, 1));
    for (const el of els) { if (bar.contains(el)) continue; const n = (el as HTMLElement).closest?.("[data-nav]") as HTMLElement | null; if (n) { setTone(n.dataset.nav === "dark" ? "dark" : "light"); return; } }
    setTone("light");
  }, []);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > lastY.current && y > 140 && !menu); lastY.current = y;
      cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(sample);
    };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    const t = setTimeout(sample, 350);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); clearTimeout(t); cancelAnimationFrame(raf.current); };
  }, [sample, menu, path]);
  useEffect(() => { setMobile(false); setMenu(false); setHidden(false); }, [path]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);

  const circle = "nav-circle flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-95";
  return (
    <>
      <motion.header ref={ref} data-tone={tone} animate={{ y: hidden ? -110 : 0 }} initial={{ y: -80 }} transition={{ type: "spring", stiffness: 380, damping: 36 }} className="nav fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
          <TLink href="/" className="flex items-center gap-2.5" aria-label="FMC Keffi Drug Information Unit, home">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white"><svg width="22" height="22" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round"><circle cx="24" cy="24" r="5" /><path d="M24 5v11M24 32v11M5 24h11M32 24h11" /></svg></span>
            <span className="hidden font-display text-[15px] font-extrabold leading-none transition-colors sm:block" style={{ color: "var(--n-logo)" }}>FMCK<span className="opacity-60"> DIU</span></span>
          </TLink>

          <nav className="nav-pill hidden items-center gap-0.5 rounded-full p-1.5 lg:flex" aria-label="Main" onMouseLeave={() => setHover(null)}>
            {NAV.map((n) => { const on = active(n.href); return (
              <TLink key={n.href} href={n.href} onMouseEnter={() => setHover(n.href)} className="relative rounded-full px-4 py-2 text-[13px] font-semibold transition-colors" style={{ color: on ? "var(--n-active-fg)" : hover === n.href ? "var(--n-fg-strong)" : "var(--n-fg)" }}>
                {on && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full" style={{ background: "var(--n-active-bg)" }} transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                {hover === n.href && !on && <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-full" style={{ background: "var(--n-hover)" }} transition={{ type: "spring", stiffness: 600, damping: 40 }} />}
                <span className="relative">{n.label}</span>
              </TLink>); })}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={() => setSearch(true)} aria-label="Search (Ctrl+K)" className={circle}><Search size={18} /></button>
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} aria-label="Account and settings" aria-expanded={menu} className={circle}>{user ? <span className="text-sm font-bold">{user.name[0]}</span> : <User size={18} />}</button>
              <AnimatePresence>{menu && <><div className="fixed inset-0 z-40" onClick={() => setMenu(false)} /><AccountMenu user={user} onClose={() => setMenu(false)} /></>}</AnimatePresence>
            </div>
            <motion.span whileTap={{ scale: 0.95 }} className="hidden sm:inline-flex"><TLink href="/ask-the-diu" className="nav-cta group flex h-11 items-center gap-2 rounded-full px-5 text-[13px] font-bold transition-transform duration-200 hover:scale-[1.03]">Ask the DIU<ArrowUpRight size={15} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></TLink></motion.span>
            <button className={`${circle} lg:hidden`} aria-label="Open menu" onClick={() => setMobile(true)}><Menu size={19} /></button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-[90] flex flex-col bg-bg" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.22 }}>
            <div className="flex items-center justify-between p-4"><b className="font-display text-lg">Menu</b><button onClick={() => setMobile(false)} aria-label="Close menu" className="flex h-11 w-11 items-center justify-center rounded-full border"><X size={19} /></button></div>
            <motion.nav initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.04 } } }} className="flex flex-col px-5" data-lenis-prevent>
              {[...NAV.map((n) => [n.label, n.href]), ["Ask the DIU", "/ask-the-diu"], ["Safety bulletins", "/drug-alerts"], ["About", "/about"]].map(([l, h]) => (
                <motion.div key={h} variants={{ h: { opacity: 0, x: -16 }, s: { opacity: 1, x: 0 } }}><TLink href={h} className="flex items-center justify-between border-b py-4 font-display text-2xl font-bold" onClick={() => setMobile(false)}>{l}<ArrowUpRight size={20} className="text-ink-3" /></TLink></motion.div>
              ))}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
      <SearchModal open={search} onClose={() => setSearch(false)} />
    </>
  );
}
