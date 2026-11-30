-- Step 1 of 3 — AFL teams only (~45 lines). Safe to re-run. Does not delete NBA teams.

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

-- Always refresh O/U lines (clubs may already exist without ou_line from an earlier insert).
update public.teams set ou_line = 12.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'ADE';
update public.teams set ou_line = 15.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'BRI';
update public.teams set ou_line = 13.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'CAR';
update public.teams set ou_line = 13.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'COL';
update public.teams set ou_line = 3.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'ESS';
update public.teams set ou_line = 15.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'FRE';
update public.teams set ou_line = 11.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'GCS';
update public.teams set ou_line = 15.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'GEE';
update public.teams set ou_line = 9.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'GWS';
update public.teams set ou_line = 16.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'HAW';
update public.teams set ou_line = 11.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'MEL';
update public.teams set ou_line = 10.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'NTH';
update public.teams set ou_line = 6.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'PA';
update public.teams set ou_line = 3.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'RIC';
update public.teams set ou_line = 10.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'STK';
update public.teams set ou_line = 14.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'SYD';
update public.teams set ou_line = 6.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'WCE';
update public.teams set ou_line = 14.5, total_season_games = 23 where sport = 'AFL' and abbreviation = 'WB';

select abbreviation, name, ou_line
from public.teams
where sport = 'AFL'
order by abbreviation;