create table if not exists public.birthday_pages (
  slug text primary key,
  payload jsonb not null,
  password_hash text,
  delete_token_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.birthday_pages enable row level security;

-- Page reads and password checks go through the server API.
-- The service-role key must only be used by the server and never exposed to the browser.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'birthday-media',
  'birthday-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4', 'audio/webm', 'audio/wav']
)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Allow birthday media uploads" on storage.objects;

create policy "Allow public birthday media reads"
on storage.objects for select to anon, authenticated
using (bucket_id = 'birthday-media');
