"use client";
import { motion } from "motion/react";
import { TLink } from "@/components/motion/TLink";
import { ArrowRight, Loader2 } from "lucide-react";
import clsx from "clsx";

type V = "primary" | "dark" | "soft" | "ghost" | "danger" | "teal" | "light";
const styles: Record<V, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  teal: "bg-teal text-white hover:brightness-110",
  dark: "bg-ink text-bg hover:opacity-90",
  light: "bg-white text-[#0a1424] hover:bg-white/90",
  soft: "bg-primary-tint text-primary hover:brightness-95",
  ghost: "border border-line bg-surface text-ink hover:bg-surface-2 hover:border-ink-3/40",
  danger: "bg-bad text-white hover:brightness-95",
};
type P = { variant?: V; size?: "sm" | "md" | "lg"; arrow?: boolean; loading?: boolean; href?: string; className?: string; children: React.ReactNode } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

export function Button({ variant = "primary", size = "md", arrow, loading, href, className, children, disabled, ...rest }: P) {
  const cls = clsx(
    "group inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold transition-[background,filter,opacity,border-color] duration-200 disabled:cursor-not-allowed disabled:opacity-50",
    size === "sm" ? "px-4 py-2 text-[13px]" : size === "lg" ? "px-7 py-3.5 text-[15px]" : "px-5 py-2.5 text-sm", styles[variant], className,
  );
  const inner = (<>{loading && <Loader2 size={15} className="animate-spin" />}{children}{arrow && <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />}</>);
  if (href) return <motion.span whileTap={{ scale: 0.96 }} transition={{ duration: 0.1 }} className="inline-flex"><TLink href={href} className={cls}>{inner}</TLink></motion.span>;
  return <motion.button whileTap={{ scale: 0.96 }} transition={{ duration: 0.1 }} className={cls} disabled={disabled || loading} {...(rest as object)}>{inner}</motion.button>;
}
