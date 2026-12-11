-- MOSWEB digital magazine management
create table if not exists public.magazines (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  issue_number text,
  published_at timestamptz,
  pdf_url text,
  cover_image_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists magazines_publication_idx on public.magazines(status, published_at desc);
alter table public.magazines enable row level security;

drop policy if exists "Public can read published magazines" on public.magazines;
create policy "Public can read published magazines" on public.magazines
for select to anon, authenticated using (status = 'published');
drop policy if exists "MosWeb admins can read all magazines" on public.magazines;
create policy "MosWeb admins can read all magazines" on public.magazines
for select to authenticated using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "MosWeb admins can insert magazines" on public.magazines;
create policy "MosWeb admins can insert magazines" on public.magazines
for insert to authenticated with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "MosWeb admins can update magazines" on public.magazines;
create policy "MosWeb admins can update magazines" on public.magazines
for update to authenticated using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "MosWeb admins can delete magazines" on public.magazines;
create policy "MosWeb admins can delete magazines" on public.magazines
for delete to authenticated using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
grant select on public.magazines to anon, authenticated;
grant insert, update, delete on public.magazines to authenticated;

create or replace function public.set_magazine_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists magazines_updated_at on public.magazines;
create trigger magazines_updated_at before update on public.magazines
for each row execute function public.set_magazine_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('magazine-assets', 'magazine-assets', true, 52428800, array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 52428800,
  allowed_mime_types = array['application/pdf','image/jpeg','image/png','image/webp'];
drop policy if exists "Public can view magazine assets" on storage.objects;
create policy "Public can view magazine assets" on storage.objects
for select to anon, authenticated using (bucket_id = 'magazine-assets');
drop policy if exists "MosWeb admins can upload magazine assets" on storage.objects;
create policy "MosWeb admins can upload magazine assets" on storage.objects
for insert to authenticated with check (bucket_id = 'magazine-assets' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "MosWeb admins can update magazine assets" on storage.objects;
create policy "MosWeb admins can update magazine assets" on storage.objects
for update to authenticated using (bucket_id = 'magazine-assets' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check (bucket_id = 'magazine-assets' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "MosWeb admins can delete magazine assets" on storage.objects;
create policy "MosWeb admins can delete magazine assets" on storage.objects
for delete to authenticated using (bucket_id = 'magazine-assets' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
