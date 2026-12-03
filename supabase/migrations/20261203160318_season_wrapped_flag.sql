-- Season Wrapped: the end-of-season recap stays hidden until an admin flips it on, so the
-- league gets a reveal moment instead of watching it fill in week by week.
alter table public.seasons
  add column wrapped_enabled boolean not null default false;
