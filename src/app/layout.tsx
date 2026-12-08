import type { Metadata, Viewport } from "next";
import { THEME_SCRIPT } from "@theboardgamesfamily/ui/apps";
import { CREATOR_NAME, CREATOR_SITE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: CREATOR_NAME, url: CREATOR_SITE }],
  creator: CREATOR_NAME,
  publisher: CREATOR_NAME,
  keywords: [
    "board game collection",
    "board game shelf planner",
    "board game storage",
    "BoardGameGeek",
    "BGG collection",
    "Kallax board games",
    "IKEA Kallax",
    "Billy bookcase",
    "custom shelves",
    "shelf planner",
    "3D shelf visualiser",
  ],
  category: "games",
  // Share links (?s=…) are views of the same page; keep one canonical URL.
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en",
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#1d1512" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script sets the dark class before React starts.
    <html lang="en" data-app="shelfie" className="antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex h-dvh flex-col overflow-hidden">{children}</body>
    </html>
  );
}
