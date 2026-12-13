begin;
alter table public.profiles add column ranking_enabled boolean not null default true;
alter table public.profiles alter column ranking_enabled set default false;
create or replace function public.get_ev_leaderboard(p_start timestamptz default null)
returns table(user_id uuid,total_points bigint,evs_count bigint,average_score numeric,max_score integer)
language sql stable security definer set search_path = ''
as $$
select e.user_id, coalesce(sum(e.score),0), count(*), coalesce(avg(e.score),0), max(e.score)
from public.evs e
where (p_start is null or e.created_at >= p_start)
and (select count(*)=1 and coalesce(bool_and(p.ranking_enabled),false) from public.profiles p where p.user_id=auth.uid())
and (select count(*)=1 and coalesce(bool_and(p.ranking_enabled),false) from public.profiles p where p.user_id=e.user_id)
group by e.user_id order by count(*) desc,sum(e.score) desc,e.user_id
$$;
revoke all on function public.get_ev_leaderboard(timestamptz) from public, anon;
grant execute on function public.get_ev_leaderboard(timestamptz) to authenticated;
grant update (ranking_enabled) on public.profiles to authenticated;
commit;
