import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SiteChrome } from "@/components/SiteChrome";


const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["500", "600", "700"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const DESCRIPTION =
  "Puente connects Colombian founders with mentors and investors from around the world, especially successful Colombians abroad who want to put their capital, experience and network back into Colombia.";

export const metadata: Metadata = {
  title: "Puente · Venture Network",
  description: DESCRIPTION,
  applicationName: "Puente",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "Puente · Venture Network",
    description: DESCRIPTION,
    siteName: "Puente",
    type: "website",
    locale: "es_CO",
    alternateLocale: ["en_US"],
  },
  twitter: { card: "summary", title: "Puente · Venture Network", description: DESCRIPTION },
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
