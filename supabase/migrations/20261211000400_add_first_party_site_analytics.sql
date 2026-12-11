create table if not exists public.site_analytics_pageviews (
  id bigint generated always as identity primary key,
  session_id uuid not null,
  page_path text not null check (char_length(page_path) between 1 and 500),
  referrer_domain text,
  device_type text not null default 'unknown' check (device_type in ('mobile','desktop','tablet','unknown')),
  created_at timestamptz not null default now()
);

create index if not exists site_analytics_pageviews_created_at_idx
  on public.site_analytics_pageviews (created_at desc);
create index if not exists site_analytics_pageviews_path_created_idx
  on public.site_analytics_pageviews (page_path, created_at desc);
create index if not exists site_analytics_pageviews_session_created_idx
  on public.site_analytics_pageviews (session_id, created_at desc);

alter table public.site_analytics_pageviews enable row level security;
grant insert on public.site_analytics_pageviews to anon, authenticated;
revoke all on public.site_analytics_pageviews from anon, authenticated;

drop policy if exists "Public can record anonymous page views" on public.site_analytics_pageviews;
create policy "Public can record anonymous page views"
on public.site_analytics_pageviews for insert
to anon, authenticated
with check (
  session_id is not null
  and char_length(page_path) between 1 and 500
  and device_type in ('mobile','desktop','tablet','unknown')
  and (referrer_domain is null or char_length(referrer_domain) <= 255)
);

create or replace function public.get_site_analytics(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 30), 90));
  v_result jsonb;
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'not authorized';
  end if;

  with filtered as (
    select session_id, page_path, referrer_domain, device_type, created_at
    from public.site_analytics_pageviews
    where created_at >= now() - make_interval(days => v_days)
  ),
  totals as (
    select count(*)::bigint as pageviews,
           count(distinct session_id)::bigint as sessions
    from filtered
  ),
  daily as (
    select d.day::date as day,
           count(f.created_at)::bigint as pageviews,
           count(distinct f.session_id)::bigint as sessions
    from generate_series(current_date - (v_days - 1), current_date, interval '1 day') as d(day)
    left join filtered f on f.created_at >= d.day and f.created_at < d.day + interval '1 day'
    group by d.day
    order by d.day
  ),
  pages as (
    select page_path as name, count(*)::bigint as value
    from filtered group by page_path order by value desc limit 10
  ),
  referrers as (
    select coalesce(nullif(referrer_domain, ''), 'Άμεση / Άγνωστη') as name,
           count(*)::bigint as value
    from filtered group by 1 order by value desc limit 10
  ),
  devices as (
    select device_type as name, count(*)::bigint as value
    from filtered group by device_type order by value desc
  )
  select jsonb_build_object(
    'days', v_days,
    'pageviews', totals.pageviews,
    'sessions', totals.sessions,
    'daily', coalesce((select jsonb_agg(to_jsonb(daily) order by day) from daily), '[]'::jsonb),
    'top_pages', coalesce((select jsonb_agg(to_jsonb(pages) order by value desc) from pages), '[]'::jsonb),
    'referrers', coalesce((select jsonb_agg(to_jsonb(referrers) order by value desc) from referrers), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(to_jsonb(devices) order by value desc) from devices), '[]'::jsonb)
  ) into v_result
  from totals;

  return v_result;
end;
$$;

revoke all on function public.get_site_analytics(integer) from public;
grant execute on function public.get_site_analytics(integer) to authenticated;
