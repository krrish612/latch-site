import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { HEADLINE } from "@/lib/content";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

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
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="bg-ground font-sans text-ink">{children}</body>
    </html>
  );
}
