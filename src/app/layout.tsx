import type { Metadata } from "next";
import { Great_Vibes } from "next/font/google";
import "./globals.css";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-script",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Happy Birthday, Roshani ♡",
  description: "A birthday surprise made with love for Roshani (Riri), from Peshal.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Happy Birthday, Roshani ♡",
    description: "A birthday surprise made with love for Roshani, from Peshal.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Happy Birthday, Roshani" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Happy Birthday, Roshani ♡",
    description: "A birthday surprise made with love for Roshani, from Peshal.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={greatVibes.variable}>{children}</body>
    </html>
  );
}
