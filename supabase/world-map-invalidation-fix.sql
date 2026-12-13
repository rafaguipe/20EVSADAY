begin;
drop trigger geo_preference_invalidate on ev_geo.preferences;
create trigger geo_preference_invalidate after update on ev_geo.preferences for each row when (old.enabled and (not new.enabled or old.consent_version is distinct from new.consent_version)) execute function ev_geo.invalidate_release();
create trigger geo_preference_delete_invalidate after delete on ev_geo.preferences for each statement execute function ev_geo.invalidate_release();
commit;