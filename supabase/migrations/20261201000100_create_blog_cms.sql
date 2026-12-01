-- MosWeb CMS: articles, categories, administrator-only writes and public image delivery.
create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  category text not null default 'General',
  article_type text not null default 'GUIDE',
  reading_time text not null default '5 MIN READ',
  body jsonb not null default '[]'::jsonb,
  source text,
  source_label text,
  tags text[] not null default '{}',
  cover_image_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  author_id uuid references auth.users(id) on delete set null default auth.uid(),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_publication_idx on public.articles(status, published_at desc);
create index if not exists articles_category_idx on public.articles(category);
create index if not exists articles_tags_idx on public.articles using gin(tags);

create or replace function public.set_article_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists articles_updated_at on public.articles;
create trigger articles_updated_at before update on public.articles
for each row execute function public.set_article_updated_at();

-- Admin privilege comes only from app_metadata, which users cannot edit themselves.
create or replace function public.is_mosweb_admin()
returns boolean language sql stable security invoker set search_path = ''
as $$
  select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

alter table public.articles enable row level security;
alter table public.categories enable row level security;

drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles" on public.articles
for select to anon, authenticated using (status = 'published');

drop policy if exists "MosWeb admins can read all articles" on public.articles;
create policy "MosWeb admins can read all articles" on public.articles
for select to authenticated using (public.is_mosweb_admin());

drop policy if exists "MosWeb admins can insert articles" on public.articles;
create policy "MosWeb admins can insert articles" on public.articles
for insert to authenticated with check (public.is_mosweb_admin() and (author_id is null or author_id = (select auth.uid())));

drop policy if exists "MosWeb admins can update articles" on public.articles;
create policy "MosWeb admins can update articles" on public.articles
for update to authenticated using (public.is_mosweb_admin()) with check (public.is_mosweb_admin());

drop policy if exists "MosWeb admins can delete articles" on public.articles;
create policy "MosWeb admins can delete articles" on public.articles
for delete to authenticated using (public.is_mosweb_admin());

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories
for select to anon, authenticated using (true);

drop policy if exists "MosWeb admins can manage categories" on public.categories;
create policy "MosWeb admins can manage categories" on public.categories
for all to authenticated using (public.is_mosweb_admin()) with check (public.is_mosweb_admin());

grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

insert into public.categories (name, slug) values
  ('Windows & WinPE', 'windows-winpe'),
  ('Linux', 'linux'),
  ('Web Development', 'web-development'),
  ('WordPress', 'wordpress'),
  ('Mobile', 'mobile')
on conflict (slug) do nothing;

-- Public image bucket; only administrators may upload, replace or delete images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('article-images', 'article-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','image/avif'];

drop policy if exists "Public can view article images" on storage.objects;
create policy "Public can view article images" on storage.objects
for select to anon, authenticated using (bucket_id = 'article-images');

drop policy if exists "MosWeb admins can upload article images" on storage.objects;
create policy "MosWeb admins can upload article images" on storage.objects
for insert to authenticated with check (bucket_id = 'article-images' and public.is_mosweb_admin());

drop policy if exists "MosWeb admins can update article images" on storage.objects;
create policy "MosWeb admins can update article images" on storage.objects
for update to authenticated using (bucket_id = 'article-images' and public.is_mosweb_admin())
with check (bucket_id = 'article-images' and public.is_mosweb_admin());

drop policy if exists "MosWeb admins can delete article images" on storage.objects;
create policy "MosWeb admins can delete article images" on storage.objects
for delete to authenticated using (bucket_id = 'article-images' and public.is_mosweb_admin());


-- MosWeb Greek technology categories
insert into public.categories (name, slug) values
  ('Windows', 'windows'),
  ('Υλικό Υπολογιστών', 'yliko-ypologiston'),
  ('Λογισμικό', 'logismiko'),
  ('Android & iPhone', 'android-iphone'),
  ('Internet & Δίκτυα', 'internet-diktya'),
  ('Ασφάλεια & Απόρρητο', 'asfaleia-aporrito'),
  ('AI & Τεχνητή Νοημοσύνη', 'ai-techniti-noimosyni'),
  ('Οδηγοί Αγοράς', 'odigoi-agoras'),
  ('Gaming', 'gaming')
on conflict (slug) do nothing;
