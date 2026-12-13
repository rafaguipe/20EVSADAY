begin;
create schema if not exists ev_geo;
revoke all on schema ev_geo from public, anon, authenticated;
create table ev_geo.preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 enabled boolean not null default false
);
create table ev_geo.contributions (
 ev_id bigint primary key references public.evs(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 lat_cell smallint not null check (lat_cell between 0 and 35),
 lon_cell smallint not null check (lon_cell between 0 and 71),
 recorded_at timestamptz not null
);
alter table ev_geo.preferences enable row level security;
alter table ev_geo.contributions enable row level security;
revoke all on all tables in schema ev_geo from public, anon, authenticated;
create index on ev_geo.contributions(recorded_at);
create index on ev_geo.contributions(user_id);
-- Private storage only. No public API or collection until consent,
-- ownership validation and disclosure controls are tested.
commit;
