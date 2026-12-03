-- Season Wrapped opens itself the first time each member visits after the reveal. This is
-- the record that they have seen it, per season, so it fires once per person on any device.
create table public.wrapped_views (
  member_id uuid not null references public.profiles(id) on delete cascade,
  season_id bigint not null references public.seasons(id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (member_id, season_id)
);

-- Written and read only by the server through the service role; no client policies.
alter table public.wrapped_views enable row level security;
revoke all on public.wrapped_views from public, anon, authenticated;
