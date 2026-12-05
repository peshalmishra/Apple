import type { Metadata } from "next";
import { ririBirthday } from "@/lib/birthday";
import { readPublishedPage } from "@/lib/server-pages";
import BirthdayExperience from "./BirthdayExperience";

type Props = { params: Promise<{ slug: string }> };

function isRiriSlug(slug: string) {
  return slug === ririBirthday.slug || slug === "riri-demo";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = isRiriSlug(slug) ? ririBirthday : await readPublishedPage(slug);
  if (!page) {
    return {
      title: "A birthday surprise for Roshani ♡",
      description: "A little birthday surprise, made with love.",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `Happy Birthday, ${page.recipientFullName} ♡`,
    description: `A birthday surprise for ${page.recipientFullName}, from ${page.senderFullName}.`,
    robots: { index: false, follow: false },
    openGraph: {
      title: `Happy Birthday, ${page.recipientFullName} ♡`,
      description: `A birthday surprise from ${page.senderFullName}.`,
      images: [{ url: `/birthday/${slug}/opengraph-image`, width: 1200, height: 630, alt: "A birthday surprise made with love" }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Happy Birthday, ${page.recipientFullName} ♡`,
      description: `A birthday surprise from ${page.senderFullName}.`,
      images: [`/birthday/${slug}/opengraph-image`],
    },
  };
}

export default async function BirthdayPage({ params }: Props) {
  const { slug } = await params;
  const initialPage = isRiriSlug(slug) ? ririBirthday : await readPublishedPage(slug);
  return <BirthdayExperience slug={slug} initialPage={initialPage} />;
}
