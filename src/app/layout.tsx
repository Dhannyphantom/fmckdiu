import { SITE } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/motion/Providers";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Drug Information Unit | Federal Medical Centre Keffi", template: "%s | FMCKDIU" },
  description: "Medicine information, drug safety alerts and pharmacist answers from the Drug Information Unit, Federal Medical Centre Keffi.",
  applicationName: "FMCKDIU",
  keywords: ["Drug Information Unit", "FMCKDIU", "Federal Medical Centre Keffi", "drug information Nigeria", "medicine safety", "ask a pharmacist"],
  openGraph: { type: "website", siteName: "FMCKDIU", locale: "en_NG", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/og-image.png"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
};
const ORG = JSON.stringify({ "@context": "https://schema.org", "@graph": [
  { "@type": "Organization", "@id": `${SITE}/#org`, name: "Drug Information Unit, Federal Medical Centre Keffi", alternateName: "FMCKDIU", url: SITE, logo: `${SITE}/fmck-logo.png` },
  { "@type": "WebSite", url: SITE, name: "FMCKDIU", publisher: { "@id": `${SITE}/#org` } },
] });
export const viewport: Viewport = { themeColor: "#04201a" };

const themeScript = `try{var t=localStorage.getItem('diu-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body data-site="fmckdiu">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <Providers>{children}</Providers>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORG }} />
      </body>
    </html>
  );
}
