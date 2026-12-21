-- NBA regular-season W-L through games of ~21 Dec 2026. Safe to re-run.
-- Run in Supabase SQL Editor after game nights; users pull to refresh in the app.

update public.teams t
set
  current_wins = v.w,
  current_losses = v.l
from (
  values
    -- Eastern Conference
    ('ATL', 17, 11),
    ('BOS', 21, 8),
    ('BKN', 10, 18),
    ('CHA', 9, 18),
    ('CHI', 12, 16),
    ('CLE', 12, 17),
    ('DET', 16, 12),
    ('IND', 12, 16),
    ('MIA', 19, 9),
    ('MIL', 5, 25),
    ('NYK', 15, 13),
    ('ORL', 14, 13),
    ('PHI', 19, 9),
    ('TOR', 12, 16),
    ('WAS', 10, 19),
    -- Western Conference
    ('DAL', 16, 11),
    ('DEN', 14, 12),
    ('GSW', 15, 13),
    ('HOU', 21, 8),
    ('LAC', 5, 22),
    ('LAL', 22, 6),
    ('MEM', 19, 11),
    ('MIN', 20, 9),
    ('NOP', 8, 22),
    ('OKC', 15, 13),
    ('PHX', 14, 14),
    ('POR', 17, 11),
    ('SAC', 4, 23),
    ('SAS', 24, 6),
    ('UTA', 7, 23)
) as v(abbreviation, w, l)
where t.abbreviation = v.abbreviation;

select abbreviation, name, current_wins, current_losses
from public.teams
where sport = 'NBA'
order by abbreviation;