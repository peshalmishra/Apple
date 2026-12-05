import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyPagePassword } from "@/lib/page-secrets";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Page storage is not configured." }, { status: 503 });
  let body: { slug?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof body.slug !== "string" || typeof body.password !== "string" || body.password.length > 128) {
    return NextResponse.json({ error: "Enter the page password." }, { status: 400 });
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("birthday_pages").select("payload,password_hash").eq("slug", body.slug).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not verify the page password." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Page not found." }, { status: 404 });
  const expected = data.password_hash;
  if (typeof expected !== "string" || !verifyPagePassword(body.password, expected)) {
    return NextResponse.json({ error: "That password didn't match. Try again." }, { status: 401 });
  }
  return NextResponse.json({ page: data.payload });
}
