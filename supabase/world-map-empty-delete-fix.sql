begin;
-- A statement-level DELETE fires even if no rows matched.
create or replace function ev_geo.invalidate_nonempty_delete() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from removed_geo_rows) then
  delete from ev_geo.collective_release;
 end if;
 return null;
end $$;
revoke all on function ev_geo.invalidate_nonempty_delete() from public,anon,authenticated;
drop trigger geo_history_invalidate on ev_geo.contributions;
create trigger geo_history_invalidate after delete on ev_geo.contributions
 referencing old table as removed_geo_rows for each statement
 execute function ev_geo.invalidate_nonempty_delete();
drop trigger geo_preference_delete_invalidate on ev_geo.preferences;
create trigger geo_preference_delete_invalidate after delete on ev_geo.preferences
 referencing old table as removed_geo_rows for each statement
 execute function ev_geo.invalidate_nonempty_delete();
create or replace function ev_geo.invalidate_release() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from ev_geo.contributions c where c.user_id=old.user_id) then
  delete from ev_geo.collective_release;
 end if;
 return null;
end $$;
revoke all on function ev_geo.invalidate_release() from public,anon,authenticated;
commit;
