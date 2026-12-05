import BirthdayExperience from "@/app/birthday/[slug]/BirthdayExperience";
import { ririBirthday } from "@/lib/birthday";

export default function Home() {
  return <BirthdayExperience slug={ririBirthday.slug} initialPage={ririBirthday} />;
}
