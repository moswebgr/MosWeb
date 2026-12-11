create table if not exists public.site_settings (
  id text primary key default 'global' check (id = 'global'),
  cache_enabled boolean not null default true,
  articles_cache_ttl integer not null default 300 check (articles_cache_ttl between 0 and 86400),
  magazines_cache_ttl integer not null default 900 check (magazines_cache_ttl between 0 and 86400),
  cache_version bigint not null default 1,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id)
values ('global')
on conflict (id) do nothing;

alter table public.site_settings enable row level security;

grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;

drop policy if exists "Public can read site cache settings" on public.site_settings;
create policy "Public can read site cache settings"
on public.site_settings for select
to anon, authenticated
using (true);

drop policy if exists "Only admins can update site cache settings" on public.site_settings;
create policy "Only admins can update site cache settings"
on public.site_settings for update
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
