-- Apply after world-map-proposed.sql in isolated test environment.
begin;
alter table ev_geo.preferences add column decided_at timestamptz not null default now(), add column consent_version text not null default '2026-12-v3';
create function public.get_ev_geo_preference() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid(); result jsonb;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 select jsonb_build_object('enabled',p.enabled,'decided',true,'version',p.consent_version,'decided_at',p.decided_at) into result from ev_geo.preferences p where p.user_id=uid;
 return coalesce(result,jsonb_build_object('enabled',false,'decided',false));
end $$;
create function public.set_ev_geo_preference(p_enabled boolean,p_version text) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if p_enabled is null or p_version is distinct from '2026-12-v3' then raise exception 'Invalid consent decision'; end if;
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
create function public.delete_my_ev_geo_history() returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
 if uid is null then raise exception 'Authentication required'; end if;
 perform 1 from ev_geo.preferences where user_id=uid for update;
 delete from ev_geo.contributions where user_id=uid;
end $$;
revoke all on function public.delete_my_ev_geo_history() from public,anon,authenticated;
grant execute on function public.delete_my_ev_geo_history() to authenticated;
commit;
