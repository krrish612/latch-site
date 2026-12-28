import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Newsreader } from "next/font/google";
import { HEADLINE } from "@/lib/content";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const serif = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});
const sans = IBM_Plex_Sans({ variable: "--font-plex-sans", subsets: ["latin"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const title = "Latch: typed Python tool calling for LLMs";
const description =
  "Typed schemas, parallel execution, timeouts, retries, approval gates and offline trace replay for Python tool calling on Groq.";

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title,
  description,
  // Images are left out so that Next.js uses app/opengraph-image.tsx.
  openGraph: { title: HEADLINE, description, url: "/", siteName: "Latch", type: "website" },
  twitter: { card: "summary_large_image", title: HEADLINE, description, creator: "@KrrishTripathi2" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme script and some extensions set attributes on <html> before React loads. This covers only those.
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${mono.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="bg-paper font-sans text-base leading-[1.6] text-ink">{children}</body>
    </html>
  );
}
