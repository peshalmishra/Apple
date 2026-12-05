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

export const metadata: Metadata = {
  title: "Happy Birthday, Roshani ♡",
  description: "A birthday surprise made with love for Roshani (Riri), from Peshal.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={greatVibes.variable}>{children}</body>
    </html>
  );
}
