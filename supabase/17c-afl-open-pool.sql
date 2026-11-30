-- Step 3 of 3 — OPENAFL overall pool + join_open_afl_pool (~75 lines). Safe to re-run.

insert into public.leagues (name, invite_code, sport, creator_id, bonus_questions_enabled)
select 'Fine Line Overall (AFL)', 'OPENAFL', 'AFL', null, true
where not exists (select 1 from public.leagues where invite_code = 'OPENAFL');

insert into public.bonus_questions (league_id, question_key, question_text, points_worth)
select l.id, v.question_key, v.question_text, v.points_worth
from public.leagues l
cross join (
  values
    ('afl_brownlow', 'Brownlow Medallist?', 1),
    ('afl_premier', 'AFL Premiers?', 1),
    ('afl_rising_star', 'Rising Star?', 1)
) as v(question_key, question_text, points_worth)
where l.invite_code = 'OPENAFL'
  and not exists (
    select 1 from public.bonus_questions b
    where b.league_id = l.id and b.question_key = v.question_key
  );

insert into public.bonus_questions (league_id, question_key, question_text, points_worth)
select l.id, v.question_key, v.question_text, v.points_worth
from public.leagues l
cross join (
  values
    ('afl_brownlow', 'Brownlow Medallist?', 1),
    ('afl_premier', 'AFL Premiers?', 1),
    ('afl_rising_star', 'Rising Star?', 1)
) as v(question_key, question_text, points_worth)
where coalesce(l.sport, 'NBA') = 'AFL'
  and not exists (
    select 1 from public.bonus_questions b
    where b.league_id = l.id and b.question_key = v.question_key
  );

create or replace function public.join_open_afl_pool()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  lid uuid;
  uid uuid := auth.uid();
  dname text;
begin
  if uid is null then
    raise exception 'Not signed in';
  end if;

  select id into lid from public.leagues where upper(invite_code) = 'OPENAFL' limit 1;

  if lid is null then
    insert into public.leagues (name, invite_code, sport, creator_id, bonus_questions_enabled)
    values ('Fine Line Overall (AFL)', 'OPENAFL', 'AFL', uid, true)
    returning id into lid;
  end if;

  dname := public.auth_user_display_name(uid);

  insert into public.league_members (league_id, user_id, display_name)
  values (lid, uid, coalesce(dname, 'Player'))
  on conflict (league_id, user_id) do update
    set display_name = excluded.display_name;

  return lid;
end;
$$;

revoke all on function public.join_open_afl_pool() from public;
grant execute on function public.join_open_afl_pool() to authenticated;

select invite_code, name, sport from public.leagues where invite_code = 'OPENAFL';