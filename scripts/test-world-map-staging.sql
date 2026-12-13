-- Isolated staging only. Synthetic fixtures. Always roll back.
begin;
do $$
declare u uuid; first_uid uuid; eid bigint; n bigint;
begin
 for i in 1..5 loop
 u:=gen_random_uuid();
 if i=1 then first_uid:=u; end if;
 insert into auth.users(id) values(u);
 perform set_config('request.jwt.claim.sub',u::text,true);
 begin
 perform public.get_collective_ev_geo('all');
 raise exception 'Access before consent';
 exception when others then if sqlerrm <> 'Participation required' then raise; end if; end;
 perform public.set_ev_geo_preference(true,'2026-12-v3');
 for j in 1..2 loop
 eid:=-990000-i*10-j;
 insert into public.evs(id,user_id,score,created_at) values(eid,u,1,now());
 if public.record_ev_geo_checked(eid,1,2) is not true then raise exception 'missing confirmation'; end if;
 if public.record_ev_geo_checked(eid,3,4) is not false then raise exception 'false confirmation'; end if;
 end loop;
 select sum(ev_count) into n from public.get_my_ev_geo('all') where lat_cell=1 and lon_cell=2;
 if n is distinct from 2 then raise exception 'personal count'; end if;
 end loop;
 update ev_geo.contributions set recorded_at=now()-interval '1 day' where ev_id between -990052 and -990011 and lat_cell=1 and lon_cell=2;
 update ev_geo.release_clock set last_release=current_date-1;
 perform ev_geo.refresh_collective_release();
 select ev_count into n from public.get_collective_ev_geo('24h') where lat_cell=1 and lon_cell=2;
 if n is distinct from 10 then raise exception 'threshold'; end if;
 delete from ev_geo.contributions where false;
 delete from ev_geo.preferences where false;
 if not exists(select from ev_geo.collective_release) then raise exception 'empty delete invalidated release'; end if;
 perform public.set_ev_geo_preference(false,'2026-12-v3');
 if public.record_ev_geo_checked(eid,1,2) is not false then raise exception 'confirmation after withdrawal'; end if;
 if exists(select from ev_geo.collective_release) then raise exception 'stale release'; end if;
 if not exists(select from public.get_my_ev_geo('all')) then raise exception 'lost history'; end if;
 insert into ev_geo.collective_release values ('all',2,3,10,now());
 perform public.delete_my_ev_geo_history();
 if exists(select from ev_geo.collective_release) then raise exception 'real delete failed to invalidate'; end if;
 if exists(select from public.get_my_ev_geo('all')) or (select count(*) from public.evs where user_id=u)<>2 then raise exception 'deletion'; end if;
 perform set_config('request.jwt.claim.sub',first_uid::text,true);
 if not exists(select from public.get_my_ev_geo('all')) then raise exception 'other history'; end if;
 update ev_geo.release_clock set last_release=current_date-1;
 perform ev_geo.refresh_collective_release();
 if exists(select from public.get_collective_ev_geo('24h') where lat_cell=1 and lon_cell=2) then raise exception 'suppression'; end if;
end $$;
select 'passed' as synthetic_checks;
rollback;
