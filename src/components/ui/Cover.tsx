"use client";
import { useEffect, useRef, useState } from "react";
import { imageFor, sized, px, HERO } from "@/lib/images";

const BACKUP = [HERO.pills, HERO.lab, HERO.consult].map((id) => px(id));

/** Photo cover. A broken image moves on to a backup Pexels photo, then the local placeholder. */
export function Cover({ type, theme = 0, className = "", severity, image, slug, w = 800, priority }: { type: string; theme?: number; className?: string; severity?: string; image?: string; slug?: string; w?: number; priority?: boolean }) {
  const list = [imageFor({ image, slug: slug ?? `${type}-${theme}`, type, coverTheme: theme }), ...BACKUP, "/placeholder.svg"];
  const [n, setN] = useState(0);
  const ref = useRef<HTMLImageElement>(null);
  const next = () => setN((x) => Math.min(x + 1, list.length - 1));
  useEffect(() => { const i = ref.current; if (i?.complete && !i.naturalWidth) next(); }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`${/(^| )absolute( |$)/.test(className) ? "" : "relative"} overflow-hidden bg-surface-2 bg-[url(/placeholder.svg)] bg-cover bg-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} onError={next} src={sized(list[n], w)} alt="" loading={priority ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" className="photo zoom-i absolute inset-0 h-full w-full object-cover" />
      {severity === "high" && <span className="absolute inset-0 bg-[#7f1d1d]/25" />}
    </div>
  );
}
