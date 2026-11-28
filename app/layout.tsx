import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SiteChrome } from "@/components/SiteChrome";


const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["500", "600", "700"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const DESCRIPTION =
  "Puente connects Colombian founders with investors, mentors and successful Colombians abroad who want to put their capital, experience and network back into Colombia.";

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
  themeColor: "#0B5D3B",
};

// Light-only brand. Clears any dark theme saved by an earlier version of the site.
const themeScript = `(function(){try{localStorage.removeItem('puente.theme')}catch(e){}document.documentElement.dataset.theme='light'})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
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
