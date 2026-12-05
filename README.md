# Wishes worth sharing

Explore a personalized birthday experience filled with memories, letters, and little surprises. The demo is [Peshal / Plpl to Roshani / Riri](/birthday/riri-demo).

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3000` for the home page or visit the demo at `/birthday/riri-demo`.

## Add your own demo photos

Copy your photos into [`public/images`](./public/images/README.md) using the filenames listed there. The demo shows a labeled placeholder for each missing photo and uses the matching file as soon as it is added. Rebuild the app after adding photos for production.

Existing published birthday pages can be served from Supabase. Configure Supabase below if you need to load them. Use Node.js 20.9 or newer.

## Supabase setup

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL editor.
2. Copy `.env.example` to `.env.local` and set the project URL and service-role key. Keep the service-role key server-only; never prefix it with `NEXT_PUBLIC_`.
3. Restart the Next.js server. Published page records are read through the server API.
4. For Vercel, add the same environment variables to project settings and redeploy.

Optional page passwords are verified server-side. Birthday pages are not indexed and do not include ad pixels.

## Stack

Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Supabase, and `next/image`.
