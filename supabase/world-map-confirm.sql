begin;
create or replace function public.record_ev_geo_checked(p_ev_id bigint,p_lat_cell integer,p_lon_cell integer)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 perform public.record_ev_geo(p_ev_id,p_lat_cell,p_lon_cell);
 return exists (
  select 1 from ev_geo.contributions c join ev_geo.preferences p on p.user_id=c.user_id
  where c.user_id=auth.uid() and c.ev_id=p_ev_id and c.lat_cell=p_lat_cell and c.lon_cell=p_lon_cell
    and p.enabled and p.consent_version='2026-12-v3'
 );
end $$;
revoke all on function public.record_ev_geo_checked(bigint,integer,integer) from public,anon,authenticated;
grant execute on function public.record_ev_geo_checked(bigint,integer,integer) to authenticated;
commit;
