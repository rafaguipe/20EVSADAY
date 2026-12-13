begin;
create table ev_geo.release_clock (singleton boolean primary key check(singleton), last_release date not null);
alter table ev_geo.release_clock enable row level security;
revoke all on ev_geo.release_clock from public,anon,authenticated;
create function ev_geo.refresh_collective_release() returns void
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
 select periods.period,c.lat_cell,c.lon_cell,(sum(c.n)/10)*10,now()
 from (values ('all','-infinity'::timestamptz),('24h',endpoint-interval '24 hours')) periods(period,cutoff)
 cross join lateral (
 select g.lat_cell,g.lon_cell,g.user_id,least(count(*),20) n
 from ev_geo.contributions g join ev_geo.preferences p on p.user_id=g.user_id and p.enabled and p.consent_version='2026-12-v3'
 where g.recorded_at>=periods.cutoff and g.recorded_at<endpoint
 group by g.lat_cell,g.lon_cell,g.user_id
 ) c group by periods.period,c.lat_cell,c.lon_cell
 having count(*)>=5 and sum(c.n)>=10;
end $$;
revoke all on function ev_geo.refresh_collective_release() from public,anon,authenticated;
commit;
-- Candidate only: bounded approximate counts, not a formal anonymity guarantee.
-- Do not schedule in production before privacy review.
