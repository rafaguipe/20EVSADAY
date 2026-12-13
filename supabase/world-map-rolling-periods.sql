begin;
alter table ev_geo.collective_release drop constraint collective_release_period_check;
alter table ev_geo.collective_release add check(period in ('all','24h','7d'));
create or replace function ev_geo.refresh_collective_release() returns void
language plpgsql security definer set search_path='' as $$
declare endpoint timestamptz := date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
begin
 perform pg_catalog.pg_advisory_xact_lock(2042026);
 lock table ev_geo.preferences,ev_geo.contributions in share mode;
 insert into ev_geo.release_clock values(true,(endpoint at time zone 'UTC')::date)
 on conflict(singleton) do update set last_release=excluded.last_release where ev_geo.release_clock.last_release<excluded.last_release;
 if not found then return; end if;
 delete from ev_geo.collective_release;
 insert into ev_geo.collective_release(period,lat_cell,lon_cell,ev_count,released_at)
 select periods.period,c.lat_cell,c.lon_cell,(floor(sum(c.n)/10)*10)::bigint,now()
 from (values ('all','-infinity'::timestamptz),('24h',endpoint-interval '24 hours'),('7d',endpoint-interval '7 days')) periods(period,cutoff)
 cross join lateral (
 select g.lat_cell,g.lon_cell,g.user_id,least(count(*),20) n
 from ev_geo.contributions g join ev_geo.preferences p on p.user_id=g.user_id and p.enabled and p.consent_version='2026-12-v3'
 where g.recorded_at>=periods.cutoff and g.recorded_at<endpoint
 group by g.lat_cell,g.lon_cell,g.user_id
 ) c group by periods.period,c.lat_cell,c.lon_cell
 having count(*)>=5 and sum(c.n)>=10;
end $$;
revoke all on function ev_geo.refresh_collective_release() from public,anon,authenticated;

create or replace function public.get_collective_ev_geo(p_period text default 'all')
returns table(lat_cell smallint,lon_cell smallint,ev_count bigint)
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
 if uid is null or not exists(select 1 from ev_geo.preferences p where p.user_id=uid and p.enabled and p.consent_version='2026-12-v3') then raise exception 'Participation required'; end if;
 if p_period is null or p_period not in ('all','24h','7d') then raise exception 'Invalid period'; end if;
 return query select r.lat_cell,r.lon_cell,r.ev_count from ev_geo.collective_release r where r.period=p_period and r.released_at>=now()-interval '24 hours';
end $$;
revoke all on function public.get_collective_ev_geo(text) from public,anon,authenticated;
grant execute on function public.get_collective_ev_geo(text) to authenticated;
commit;