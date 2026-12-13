begin;
create or replace function public.get_ev_geo_preference() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid(); result jsonb;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 select jsonb_build_object('enabled',p.enabled,'decided',true,'version',p.consent_version,'decided_at',p.decided_at) into result from ev_geo.preferences p where p.user_id=uid;
 return coalesce(result,jsonb_build_object('enabled',false,'decided',false));
end $$;
create or replace function public.set_ev_geo_preference(p_enabled boolean,p_version text) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if p_enabled is null or p_version is distinct from '2026-12-v5' then raise exception 'Invalid consent decision'; end if;
 insert into ev_geo.preferences(user_id,enabled,decided_at,consent_version)
 values(uid,p_enabled,now(),p_version)
 on conflict(user_id) do update set enabled=excluded.enabled,decided_at=excluded.decided_at,consent_version=excluded.consent_version;
 -- Disabling stops collection and excludes contributions from collective queries.
 -- Personal history remains until explicitly deleted.
end $$;
revoke all on function public.get_ev_geo_preference() from public,anon,authenticated;
revoke all on function public.set_ev_geo_preference(boolean,text) from public,anon,authenticated;
grant execute on function public.get_ev_geo_preference() to authenticated;
grant execute on function public.set_ev_geo_preference(boolean,text) to authenticated;
create or replace function public.delete_my_ev_geo_history() returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
 if uid is null then raise exception 'Authentication required'; end if;
 perform 1 from ev_geo.preferences where user_id=uid for update;
 delete from ev_geo.contributions where user_id=uid;
end $$;
revoke all on function public.delete_my_ev_geo_history() from public,anon,authenticated;
grant execute on function public.delete_my_ev_geo_history() to authenticated;
create or replace function public.record_ev_geo(p_ev_id bigint,p_lat_cell integer,p_lon_cell integer) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); t timestamptz;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 perform 1 from ev_geo.preferences where user_id=uid and enabled and consent_version='2026-12-v5' for update;
 if not found then return; end if;
 if p_lat_cell is null or p_lon_cell is null or p_lat_cell not between 0 and 35 or p_lon_cell not between 0 and 71 then raise exception 'Invalid cell'; end if;
 select created_at into t from public.evs where id=p_ev_id and user_id=uid and created_at >= (select decided_at from ev_geo.preferences where user_id=uid) and created_at between now()-interval '2 minutes' and now()+interval '10 seconds';
 if not found then return; end if;
 insert into ev_geo.contributions(ev_id,user_id,lat_cell,lon_cell,recorded_at)
 values(p_ev_id,uid,p_lat_cell,p_lon_cell,t) on conflict(ev_id) do nothing;
end $$;
create or replace function public.get_my_ev_geo(p_period text default 'all')
returns table(lat_cell smallint,lon_cell smallint,ev_count bigint)
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid(); cutoff timestamptz;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if p_period is null or p_period not in ('all','24h','7d','30d') then raise exception 'Invalid period'; end if;
 cutoff := case p_period when '24h' then now()-interval '24 hours' when '7d' then now()-interval '7 days' when '30d' then now()-interval '30 days' else '-infinity'::timestamptz end;
 return query select c.lat_cell,c.lon_cell,count(*) from ev_geo.contributions c where c.user_id=uid and c.recorded_at>=cutoff group by c.lat_cell,c.lon_cell;
end $$;
-- Candidate collective query stays inaccessible to clients until snapshot
-- and differencing protections are implemented and reviewed.
create or replace function ev_geo.collective_candidate(p_period text)
returns table(lat_cell smallint,lon_cell smallint,ev_count bigint)
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid(); cutoff timestamptz; endpoint timestamptz := date_trunc('hour',now());
begin
 if uid is null or not exists(select 1 from ev_geo.preferences p where p.user_id=uid and p.enabled and p.consent_version='2026-12-v5') then raise exception 'Participation required'; end if;
 if p_period is null or p_period not in ('all','24h','7d','30d') then raise exception 'Invalid period'; end if;
 cutoff := case p_period when '24h' then endpoint-interval '24 hours' when '7d' then endpoint-interval '7 days' when '30d' then endpoint-interval '30 days' else '-infinity'::timestamptz end;
 return query select c.lat_cell,c.lon_cell,count(*) from ev_geo.contributions c join ev_geo.preferences p on p.user_id=c.user_id and p.enabled and p.consent_version='2026-12-v5' where c.recorded_at>=cutoff and c.recorded_at<endpoint group by c.lat_cell,c.lon_cell having count(distinct c.user_id)>=5;
end $$;
revoke all on function ev_geo.collective_candidate(text) from public,anon,authenticated;
revoke all on function public.record_ev_geo(bigint,integer,integer) from public,anon,authenticated;
revoke all on function public.get_my_ev_geo(text) from public,anon,authenticated;
grant execute on function public.record_ev_geo(bigint,integer,integer) to authenticated;
grant execute on function public.get_my_ev_geo(text) to authenticated;
create or replace function public.record_ev_geo_checked(p_ev_id bigint,p_lat_cell integer,p_lon_cell integer)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 perform public.record_ev_geo(p_ev_id,p_lat_cell,p_lon_cell);
 return exists (
  select 1 from ev_geo.contributions c join ev_geo.preferences p on p.user_id=c.user_id
  where c.user_id=auth.uid() and c.ev_id=p_ev_id and c.lat_cell=p_lat_cell and c.lon_cell=p_lon_cell
    and p.enabled and p.consent_version='2026-12-v5'
 );
end $$;
revoke all on function public.record_ev_geo_checked(bigint,integer,integer) from public,anon,authenticated;
grant execute on function public.record_ev_geo_checked(bigint,integer,integer) to authenticated;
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
 select periods.period,c.lat_cell,c.lon_cell,sum(c.n)::bigint,now()
 from (values ('all','-infinity'::timestamptz),('24h',endpoint-interval '24 hours'),('7d',endpoint-interval '7 days')) periods(period,cutoff)
 cross join lateral (
 select g.lat_cell,g.lon_cell,g.user_id,count(*) n
 from ev_geo.contributions g join ev_geo.preferences p on p.user_id=g.user_id and p.enabled and p.consent_version='2026-12-v5'
 where g.recorded_at>=periods.cutoff and g.recorded_at<endpoint
 group by g.lat_cell,g.lon_cell,g.user_id
 ) c group by periods.period,c.lat_cell,c.lon_cell
;
end $$;
revoke all on function ev_geo.refresh_collective_release() from public,anon,authenticated;

create or replace function public.get_collective_ev_geo(p_period text default 'all')
returns table(lat_cell smallint,lon_cell smallint,ev_count bigint)
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
 if uid is null or not exists(select 1 from ev_geo.preferences p where p.user_id=uid and p.enabled and p.consent_version='2026-12-v5') then raise exception 'Participation required'; end if;
 if p_period is null or p_period not in ('all','24h','7d') then raise exception 'Invalid period'; end if;
 return query select r.lat_cell,r.lon_cell,r.ev_count from ev_geo.collective_release r where r.period=p_period and r.released_at>=now()-interval '24 hours';
end $$;
revoke all on function public.get_collective_ev_geo(text) from public,anon,authenticated;
grant execute on function public.get_collective_ev_geo(text) to authenticated;
delete from ev_geo.collective_release;
delete from ev_geo.release_clock;
select ev_geo.refresh_collective_release();
commit;
begin;
create or replace function public.get_collective_ev_geo(p_period text default 'all')
returns table(lat_cell smallint,lon_cell smallint,ev_count bigint)
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
 if uid is null or not exists(select 1 from ev_geo.preferences p where p.user_id=uid and p.enabled and p.consent_version='2026-12-v5') then raise exception 'Participation required'; end if;
 if p_period is null or p_period not in ('all','24h','7d') then raise exception 'Invalid period'; end if;
 return query select g.lat_cell,g.lon_cell,count(*) from ev_geo.contributions g join ev_geo.preferences p on p.user_id=g.user_id and p.enabled and p.consent_version='2026-12-v5'
 where g.recorded_at >= case p_period when '24h' then now()-interval '24 hours' when '7d' then now()-interval '7 days' else '-infinity'::timestamptz end and g.recorded_at<=now()
 group by g.lat_cell,g.lon_cell;
end $$;
revoke all on function public.get_collective_ev_geo(text) from public,anon,authenticated;
grant execute on function public.get_collective_ev_geo(text) to authenticated;
commit;