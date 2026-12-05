import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!/^[a-z0-9-]{4,80}$/.test(slug)) return NextResponse.json({ error: "Page not found." }, { status: 404 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Page storage is not configured." }, { status: 503 });
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("birthday_pages")
    .select("payload,password_hash")
    .eq("slug", slug)
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load this birthday page." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Page not found." }, { status: 404 });
  if (data.password_hash) return NextResponse.json({ protected: true });
  return NextResponse.json({ page: data.payload });
}
