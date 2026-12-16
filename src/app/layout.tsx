import type { Metadata } from "next";
import localFont from "next/font/local";
import { StructuredData } from "@/components/structured-data";
import { EXTERNAL_LINKS, OPENBOA_VISION, SITE_URL } from "@/lib/brand";
import { pages } from "@/lib/site-pages";
import "@/design-system/generated/openboa-tokens.css";
import "./globals.css";

const rethinkSans = localFont({
  src: [
    {
      path: "../../public/fonts/rethink-sans/rethink-sans.woff2",
      weight: "400 800",
      style: "normal",
    },
    {
      path: "../../public/fonts/rethink-sans/rethink-sans-italic.woff2",
      weight: "400 800",
      style: "italic",
    },
  ],
  variable: "--font-rethink-sans",
  display: "swap",
});

const SITE_DESCRIPTION = OPENBOA_VISION.nameOrigin.body;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: pages["/"].title,
  description: SITE_DESCRIPTION,
  applicationName: "OpenBoa",
  authors: [{ name: "OpenBoa", url: SITE_URL }],
  creator: "OpenBoa",
  publisher: "OpenBoa",
  category: "technology",
  keywords: [
    "OpenBoa",
    "Business of Agents",
    "Every limit has a shelf life",
    "human imagination",
    "agent-native world",
    "open source",
  ],
  icons: {
    icon: [
      // Next.js adds the content-hashed favicon.ico from the app directory.
      { url: "/favicon-16.png?v=2", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48.png?v=2", sizes: "48x48", type: "image/png" },
      { url: "/icon.svg?v=2", sizes: "any", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "OpenBoa",
      knowsAbout: OPENBOA_VISION.nameOrigin.expansion,
      slogan: OPENBOA_VISION.headline,
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      description: SITE_DESCRIPTION,
      sameAs: [EXTERNAL_LINKS.github, EXTERNAL_LINKS.x],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "OpenBoa",
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${rethinkSans.variable} yg-root`}
      data-appearance="light"
    >
      <body className="antialiased">
        <StructuredData data={structuredData} />
        {children}
      </body>
    </html>
  );
}
