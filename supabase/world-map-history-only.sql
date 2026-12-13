create or replace function public.get_collective_ev_geo(p_period text default 'all')
returns table(lat_cell smallint,lon_cell smallint,ev_count bigint)
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
 if uid is null or not exists(select 1 from ev_geo.preferences p where p.user_id=uid and p.enabled and p.consent_version='2026-12-v3') then raise exception 'Participation required'; end if;
 if p_period is distinct from 'all' then raise exception 'Invalid period'; end if;
 return query select r.lat_cell,r.lon_cell,r.ev_count from ev_geo.collective_release r where r.period='all' and r.released_at>=now()-interval '24 hours';
end $$;
revoke all on function public.get_collective_ev_geo(text) from public,anon,authenticated;
grant execute on function public.get_collective_ev_geo(text) to authenticated;