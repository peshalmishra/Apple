import type { Metadata } from "next";
import { demoBirthday } from "@/lib/birthday";
import { readPublishedPage } from "@/lib/server-pages";
import BirthdayExperience from "./BirthdayExperience";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = slug === demoBirthday.slug ? demoBirthday : await readPublishedPage(slug);
  if (!page) {
    return {
      title: "A birthday surprise | Wishes",
      description: "A little birthday surprise, made with love.",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `A birthday surprise for ${page.recipientFullName}, from ${page.senderFullName}`,
    description: `A birthday surprise for ${page.recipientFullName}, from ${page.senderFullName}.`,
    robots: { index: false, follow: false },
    openGraph: {
      title: `A birthday surprise for ${page.recipientFullName}, from ${page.senderFullName}`,
      description: `A birthday surprise from ${page.senderFullName}.`,
      images: [{ url: `/birthday/${slug}/opengraph-image`, width: 1200, height: 630, alt: "A birthday surprise made with love" }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `A birthday surprise for ${page.recipientFullName}, from ${page.senderFullName}`,
      description: `A birthday surprise from ${page.senderFullName}.`,
      images: [`/birthday/${slug}/opengraph-image`],
    },
  };
}

export default async function BirthdayPage({ params }: Props) {
  const { slug } = await params;
  const initialPage = slug === demoBirthday.slug ? demoBirthday : await readPublishedPage(slug);
  return <BirthdayExperience slug={slug} initialPage={initialPage} />;
}
