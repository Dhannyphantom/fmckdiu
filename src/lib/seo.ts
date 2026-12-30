import type { Metadata } from "next";
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.fmckdiu.cv";
const OG = { url: "/og-image.png", width: 1200, height: 630, alt: "Drug Information Unit, Federal Medical Centre Keffi" };
export function pageMeta(path: string, title: string, description: string, index = true): Metadata {
  return { title, description, alternates: { canonical: path }, robots: index ? undefined : { index: false, follow: false },
    openGraph: { type: "website", siteName: "FMCKDIU", locale: "en_NG", url: path, title, description, images: [OG] },
    twitter: { card: "summary_large_image", title, description, images: [OG.url] } };
}
