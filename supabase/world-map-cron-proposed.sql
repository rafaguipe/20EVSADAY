-- Applied to staging only. Review privacy before production.
create extension if not exists pg_cron;
select cron.schedule('ev-geo-daily-release','10 0 * * *','select ev_geo.refresh_collective_release();');
-- Verify cron.timezone is UTC and inspect cron.job_run_details after first run.
