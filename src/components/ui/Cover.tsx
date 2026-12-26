import { imageFor, sized } from "@/lib/images";

/** Real photo cover (Pexels). Falls back to a plain tinted block if the image cannot load. */
export function Cover({ type, theme = 0, className = "", severity, image, slug, w = 800, priority }: { type: string; theme?: number; className?: string; severity?: string; image?: string; slug?: string; w?: number; priority?: boolean }) {
  const src = imageFor({ image, slug: slug ?? `${type}-${theme}`, type, coverTheme: theme });
  return (
    <div className={`relative overflow-hidden bg-surface-2 bg-[url(/placeholder.svg)] bg-cover bg-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={sized(src, w)} srcSet={src.includes("pexels") ? `${sized(src, 480)} 480w, ${sized(src, 800)} 800w, ${sized(src, 1400)} 1400w` : undefined} sizes="(min-width:1024px) 40vw, 90vw" alt="" loading={priority ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" className="photo zoom-i absolute inset-0 h-full w-full object-cover" />
      {severity === "high" && <span className="absolute inset-0 bg-[#7f1d1d]/25" />}
    </div>
  );
}
