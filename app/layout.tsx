import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Instrument_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { VisitBeacon } from "@/components/layout/visit-beacon";
import { site } from "@/lib/site";
import "./globals.css";

/** Texte courant : une grotesque chaleureuse, moins « app » qu'Inter. */
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--ff-body", display: "swap" });
/** Titres : un serif doux, avec un peu de caractère (axes SOFT et WONK). */
const display = Fraunces({
  subsets: ["latin"],
  variable: "--ff-display",
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});
/** Petites notes manuscrites, à utiliser avec parcimonie. */
const hand = Caveat({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--ff-hand",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Tenir le mois : manger bien avec le budget que tu as, jusqu'à la paie",
    template: "%s | Tenir le mois",
  },
  description: site.description,
  applicationName: site.name,
  openGraph: { siteName: site.name, locale: site.locale, type: "website" },
};

export const viewport: Viewport = { themeColor: "#2E7D5B" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${sans.variable} ${display.variable} ${hand.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Header />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer />
        <VisitBeacon />
        {/* Mesure d'audience sans cookie : active seulement une fois déployé sur Vercel. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
