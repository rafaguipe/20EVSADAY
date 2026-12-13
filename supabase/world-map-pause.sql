-- Operational rollback after installation. Keep EVs, consent and geographic history.
begin;
select cron.unschedule(jobid) from cron.job where jobname='ev-geo-daily-release';
revoke execute on function public.record_ev_geo_checked(bigint,integer,integer), public.record_ev_geo(bigint,integer,integer), public.get_collective_ev_geo(text)
from public,anon,authenticated;
commit;
