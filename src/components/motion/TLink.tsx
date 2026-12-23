"use client";
import Link from "next/link";
import { useTransitionNav } from "./Providers";

/** next/link that plays the page-transition curtain before navigating. */
export function TLink({ href, children, onClick, ...rest }: React.ComponentProps<typeof Link>) {
  const go = useTransitionNav();
  const h = typeof href === "string" ? href : href.pathname ?? "/";
  const internal = h.startsWith("/") && !h.startsWith("//");
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || !internal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || rest.target === "_blank" || h.startsWith("/#")) return;
        e.preventDefault();
        go(h);
      }}
    >
      {children}
    </Link>
  );
}
