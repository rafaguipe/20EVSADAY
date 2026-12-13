-- Apply after storage and consent proposals in staging only.
begin;
create function public.record_ev_geo(p_ev_id bigint,p_lat_cell integer,p_lon_cell integer) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); t timestamptz;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 perform 1 from ev_geo.preferences where user_id=uid and enabled and consent_version='2026-12-v3' for update;
 if not found then return; end if;
 if p_lat_cell is null or p_lon_cell is null or p_lat_cell not between 0 and 35 or p_lon_cell not between 0 and 71 then raise exception 'Invalid cell'; end if;
 select created_at into t from public.evs where id=p_ev_id and user_id=uid and created_at >= (select decided_at from ev_geo.preferences where user_id=uid) and created_at between now()-interval '2 minutes' and now()+interval '10 seconds';
 if not found then return; end if;
 insert into ev_geo.contributions(ev_id,user_id,lat_cell,lon_cell,recorded_at)
 values(p_ev_id,uid,p_lat_cell,p_lon_cell,t) on conflict(ev_id) do nothing;
end $$;
create function public.get_my_ev_geo(p_period text default 'all')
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
create function ev_geo.collective_candidate(p_period text)
returns table(lat_cell smallint,lon_cell smallint,ev_count bigint)
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid(); cutoff timestamptz; endpoint timestamptz := date_trunc('hour',now());
begin
 if uid is null or not exists(select 1 from ev_geo.preferences p where p.user_id=uid and p.enabled and p.consent_version='2026-12-v3') then raise exception 'Participation required'; end if;
 if p_period is null or p_period not in ('all','24h','7d','30d') then raise exception 'Invalid period'; end if;
 cutoff := case p_period when '24h' then endpoint-interval '24 hours' when '7d' then endpoint-interval '7 days' when '30d' then endpoint-interval '30 days' else '-infinity'::timestamptz end;
 return query select c.lat_cell,c.lon_cell,count(*) from ev_geo.contributions c join ev_geo.preferences p on p.user_id=c.user_id and p.enabled and p.consent_version='2026-12-v3' where c.recorded_at>=cutoff and c.recorded_at<endpoint group by c.lat_cell,c.lon_cell having count(distinct c.user_id)>=5;
end $$;
revoke all on function ev_geo.collective_candidate(text) from public,anon,authenticated;
revoke all on function public.record_ev_geo(bigint,integer,integer) from public,anon,authenticated;
revoke all on function public.get_my_ev_geo(text) from public,anon,authenticated;
grant execute on function public.record_ev_geo(bigint,integer,integer) to authenticated;
grant execute on function public.get_my_ev_geo(text) to authenticated;
commit;
