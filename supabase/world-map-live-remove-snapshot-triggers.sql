begin;
drop trigger if exists geo_preference_invalidate on ev_geo.preferences;
drop trigger if exists geo_preference_delete_invalidate on ev_geo.preferences;
drop trigger if exists geo_history_invalidate on ev_geo.contributions;
select cron.unschedule(jobid) from cron.job where jobname='ev-geo-daily-release';
commit;