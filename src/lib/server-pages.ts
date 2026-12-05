import { createClient } from "@supabase/supabase-js";
import type { BirthdayPageData } from "@/lib/birthday";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function readPublishedPage(slug: string): Promise<BirthdayPageData | null> {
  const client = getAdminClient();
  if (!client) return null;
  const { data, error } = await client
    .from("birthday_pages")
    .select("payload,password_hash")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("Could not load birthday page", error.message);
    return null;
  }
  if (data?.password_hash) return null;
  return (data?.payload as BirthdayPageData | undefined) ?? null;
}

export function hasPageDatabase() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
