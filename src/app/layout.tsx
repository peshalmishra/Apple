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
  title: "Wishes worth sharing",
  description: "Make a birthday feel like theirs with a personal page full of memories, letters, and little surprises.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={greatVibes.variable}>{children}</body>
    </html>
  );
}
