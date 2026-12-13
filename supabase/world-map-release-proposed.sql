-- Staging-only candidate: fixed daily release, coarse counts, invalidate on withdrawal.
begin;
create table ev_geo.collective_release (
 period text not null check(period in ('all','24h')),
 lat_cell smallint not null, lon_cell smallint not null,
 ev_count bigint not null, released_at timestamptz not null,
 primary key(period,lat_cell,lon_cell)
);
alter table ev_geo.collective_release enable row level security;
revoke all on ev_geo.collective_release from public,anon,authenticated;
create function ev_geo.invalidate_release() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 delete from ev_geo.collective_release;
 return null;
end $$;
revoke all on function ev_geo.invalidate_release() from public,anon,authenticated;
create trigger geo_preference_invalidate after update or delete on ev_geo.preferences for each statement execute function ev_geo.invalidate_release();
create trigger geo_history_invalidate after delete on ev_geo.contributions for each statement execute function ev_geo.invalidate_release();
create function public.get_collective_ev_geo(p_period text default 'all')
returns table(lat_cell smallint,lon_cell smallint,ev_count bigint)
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
 if uid is null or not exists(select 1 from ev_geo.preferences p where p.user_id=uid and p.enabled and p.consent_version='2026-12-v3') then raise exception 'Participation required'; end if;
 if p_period is null or p_period not in ('all','24h') then raise exception 'Invalid period'; end if;
 return query select r.lat_cell,r.lon_cell,r.ev_count from ev_geo.collective_release r where r.period=p_period and r.released_at>=now()-interval '24 hours';
end $$;
revoke all on function public.get_collective_ev_geo(text) from public,anon,authenticated;
grant execute on function public.get_collective_ev_geo(text) to authenticated;
commit;
-- Publication intentionally disabled pending longitudinal privacy review.
