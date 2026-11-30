-- AFL: teams, overall pool (OPENAFL), auto-join RPC, sport-aware pick lock, bonus tiebreakers.
-- Safe to re-run. Does not delete NBA teams.
--
-- Hard to copy this whole file in Supabase? Run three small files instead (see AFL-SETUP.md):
--   17a-afl-teams.sql → 17b-afl-season-lock-rls.sql → 17c-afl-open-pool.sql

grant select on public.teams to anon, authenticated;

alter table public.teams enable row level security;

drop policy if exists "Public read teams" on public.teams;
create policy "Public read teams"
  on public.teams for select to anon, authenticated using (true);

insert into public.teams (
  sport, name, abbreviation, primary_color, secondary_color,
  total_season_games, ou_line, current_wins, current_losses
)
select v.*
from (
  values
    ('AFL', 'Adelaide Crows', 'ADE', '#002a6f', '#ffaf25', 23, 12.5, 0, 0),
    ('AFL', 'Brisbane Lions', 'BRI', '#6d144a', '#0e0e6d', 23, 15.5, 0, 0),
    ('AFL', 'Carlton Blues', 'CAR', '#0d0e5f', '#ffffff', 23, 13.5, 0, 0),
    ('AFL', 'Collingwood Magpies', 'COL', '#222222', '#e2e2e2', 23, 13.5, 0, 0),
    ('AFL', 'Essendon Bombers', 'ESS', '#b93535', '#353535', 23, 3.5, 0, 0),
    ('AFL', 'Fremantle Dockers', 'FRE', '#5d368f', '#eeeeee', 23, 15.5, 0, 0),
    ('AFL', 'Geelong Cats', 'GEE', '#173246', '#eeeeee', 23, 15.5, 0, 0),
    ('AFL', 'Gold Coast Suns', 'GCS', '#b1212b', '#c09840', 23, 11.5, 0, 0),
    ('AFL', 'Greater Western Sydney Giants', 'GWS', '#f07947', '#4e4e4f', 23, 9.5, 0, 0),
    ('AFL', 'Hawthorn Hawks', 'HAW', '#462d22', '#ffa606', 23, 16.5, 0, 0),
    ('AFL', 'Melbourne Demons', 'MEL', '#00274d', '#ca1b09', 23, 11.5, 0, 0),
    ('AFL', 'North Melbourne Kangaroos', 'NTH', '#124cb1', '#eeeeee', 23, 10.5, 0, 0),
    ('AFL', 'Port Adelaide Power', 'PA', '#2498a5', '#eeeeee', 23, 6.5, 0, 0),
    ('AFL', 'Richmond Tigers', 'RIC', '#e6b843', '#111111', 23, 3.5, 0, 0),
    ('AFL', 'St Kilda Saints', 'STK', '#b12526', '#333332', 23, 10.5, 0, 0),
    ('AFL', 'Sydney Swans', 'SYD', '#b61300', '#e1e1e1', 23, 14.5, 0, 0),
    ('AFL', 'West Coast Eagles', 'WCE', '#24275a', '#fabd26', 23, 6.5, 0, 0),
    ('AFL', 'Western Bulldogs', 'WB', '#25269f', '#b31419', 23, 14.5, 0, 0)
) as v(
  sport, name, abbreviation, primary_color, secondary_color,
  total_season_games, ou_line, current_wins, current_losses
)
where not exists (
  select 1 from public.teams t
  where t.sport = v.sport and t.abbreviation = v.abbreviation
);

-- Season lock times (UTC)
create table if not exists public.app_settings (
  key text primary key,
  value timestamptz not null
);

insert into public.app_settings (key, value)
values
  ('nba_season_pick_lock_at', '2026-10-20 19:00:00+00'),
  ('afl_season_pick_lock_at', '2027-03-11 08:30:00+00')
on conflict (key) do update set value = excluded.value;

create or replace function public.picks_editing_locked_for_sport(p_sport text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select now() >= coalesce(
    (
      select value from public.app_settings
      where key = lower(trim(p_sport)) || '_season_pick_lock_at'
    ),
    'infinity'::timestamptz
  );
$$;

create or replace function public.picks_editing_locked_for_league(p_league_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.picks_editing_locked_for_sport(
    coalesce(
      (select l.sport from public.leagues l where l.id = p_league_id),
      'NBA'
    )
  );
$$;

create or replace function public.picks_editing_locked()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.picks_editing_locked_for_sport('NBA');
$$;

revoke all on function public.picks_editing_locked_for_sport(text) from public;
grant execute on function public.picks_editing_locked_for_sport(text) to authenticated;
revoke all on function public.picks_editing_locked_for_league(uuid) from public;
grant execute on function public.picks_editing_locked_for_league(uuid) to authenticated;

-- RLS: lock picks per league sport
drop policy if exists "Users insert predictions until season lock" on public.team_predictions;
drop policy if exists "Users update predictions until season lock" on public.team_predictions;
drop policy if exists "Users delete predictions until season lock" on public.team_predictions;

create policy "Users insert predictions until season lock"
  on public.team_predictions for insert to authenticated
  with check (
    user_id = auth.uid()
    and not public.picks_editing_locked_for_league(league_id)
    and exists (
      select 1 from public.league_members m
      where m.league_id = team_predictions.league_id and m.user_id = auth.uid()
    )
  );

create policy "Users update predictions until season lock"
  on public.team_predictions for update to authenticated
  using (user_id = auth.uid() and not public.picks_editing_locked_for_league(league_id))
  with check (user_id = auth.uid());

create policy "Users delete predictions until season lock"
  on public.team_predictions for delete to authenticated
  using (user_id = auth.uid() and not public.picks_editing_locked_for_league(league_id));

drop policy if exists "Insert bonus answers until season lock" on public.bonus_answers;
drop policy if exists "Update bonus answers until season lock" on public.bonus_answers;
drop policy if exists "Delete bonus answers until season lock" on public.bonus_answers;

create policy "Insert bonus answers until season lock"
  on public.bonus_answers for insert to authenticated
  with check (
    user_id = auth.uid()
    and not public.picks_editing_locked_for_league(
      (select q.league_id from public.bonus_questions q where q.id = bonus_answers.question_id)
    )
    and exists (
      select 1
      from public.bonus_questions q
      join public.league_members m on m.league_id = q.league_id
      where q.id = bonus_answers.question_id and m.user_id = auth.uid()
    )
  );

create policy "Update bonus answers until season lock"
  on public.bonus_answers for update to authenticated
  using (
    user_id = auth.uid()
    and not public.picks_editing_locked_for_league(
      (select q.league_id from public.bonus_questions q where q.id = bonus_answers.question_id)
    )
  )
  with check (user_id = auth.uid());

create policy "Delete bonus answers until season lock"
  on public.bonus_answers for delete to authenticated
  using (
    user_id = auth.uid()
    and not public.picks_editing_locked_for_league(
      (select q.league_id from public.bonus_questions q where q.id = bonus_answers.question_id)
    )
  );

-- Overall AFL pool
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

-- Backfill AFL bonus on private AFL leagues (not NBA)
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

select count(*) filter (where sport = 'AFL') as afl_team_count from public.teams;