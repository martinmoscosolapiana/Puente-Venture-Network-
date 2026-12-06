import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SiteChrome } from "@/components/SiteChrome";
import { SITE_URL } from "@/lib/config";


const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["500", "600", "700"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const DESCRIPTION =
  "Puente Network takes 2–3 Colombian startups every two months, sets one clear goal with each and matches them with world-class mentors in their industry and target market, plus investors following their progress. Free. No equity.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Puente Network",
  description: DESCRIPTION,
  applicationName: "Puente",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "Puente Network",
    description: DESCRIPTION,
    siteName: "Puente",
    type: "website",
    locale: "es_CO",
    alternateLocale: ["en_US"],
  },
  twitter: { card: "summary", title: "Puente Network", description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0B5D3B" },
    { media: "(prefers-color-scheme: dark)", color: "#0A1A12" },
  ],
};

// Runs before paint so the page never flashes the wrong theme: saved choice first, else the system setting.
const themeScript = `(function(){var t;try{t=localStorage.getItem('puente.theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${grotesk.variable} ${inter.variable} min-h-dvh antialiased`}>
        <Providers>
          <SiteChrome>{children}</SiteChrome>
        </Providers>
      </body>
    </html>
  );
}
