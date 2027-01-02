import type { Metadata, Viewport } from "next";
import "@fontsource/archivo-black/400.css";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/inter/wght-italic.css";
import { Navbar } from "@/components/layout/navbar";
import { RedditNavbar } from "@/components/layout/reddit-navbar";
import { REDDIT_ONLY, SHOW_CHAT_WIDGET } from "@/data/navigation";
import { FloatingContact } from "@/components/contact/floating-contact";
import { Footer } from "@/components/layout/footer";
import { MotionProvider } from "@/components/motion/providers";
import { ScrollMargins } from "@/components/motion/scroll-margins";
import { MicrosoftClarity } from "@/components/analytics/microsoft-clarity";
import { VercelAnalytics } from "@/components/analytics/vercel-analytics";
import { SITE } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: SITE.url,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#F3EFE5",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-dvh bg-paper font-sans text-ink" suppressHydrationWarning>
        <a
          href="#main"
          className="fixed left-4 top-3 z-[60] -translate-y-20 rounded-[10px] border-2 border-ink bg-yellow px-4 py-2 text-sm font-bold text-ink shadow-nb-sm transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <MotionProvider>
          {REDDIT_ONLY ? <RedditNavbar /> : <Navbar />}
          <main id="main" className="overflow-x-clip">
            {children}
          </main>
          <Footer />
          <ScrollMargins />
          {SHOW_CHAT_WIDGET && <FloatingContact />}
        </MotionProvider>
        <MicrosoftClarity />
        <VercelAnalytics />
      </body>
    </html>
  );
}
