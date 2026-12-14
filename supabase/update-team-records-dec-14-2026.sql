-- NBA regular-season W-L through games of ~14 Dec 2026. Safe to re-run.
-- Run in Supabase SQL Editor after game nights; users pull to refresh in the app.

update public.teams t
set
  current_wins = v.w,
  current_losses = v.l
from (
  values
    -- Eastern Conference
    ('ATL', 15, 9),
    ('BOS', 17, 8),
    ('BKN', 8, 16),
    ('CHA', 6, 17),
    ('CHI', 10, 14),
    ('CLE', 10, 15),
    ('DET', 15, 9),
    ('IND', 10, 15),
    ('MIA', 16, 8),
    ('MIL', 5, 21),
    ('NYK', 13, 12),
    ('ORL', 12, 11),
    ('PHI', 18, 8),
    ('TOR', 10, 14),
    ('WAS', 9, 16),
    -- Western Conference
    ('DAL', 13, 10),
    ('DEN', 13, 10),
    ('GSW', 14, 10),
    ('HOU', 19, 6),
    ('LAC', 5, 19),
    ('LAL', 18, 6),
    ('MEM', 17, 9),
    ('MIN', 19, 7),
    ('NOP', 8, 18),
    ('OKC', 13, 12),
    ('PHX', 10, 14),
    ('POR', 15, 10),
    ('SAC', 3, 21),
    ('SAS', 21, 5),
    ('UTA', 7, 19)
) as v(abbreviation, w, l)
where t.abbreviation = v.abbreviation;

select abbreviation, name, current_wins, current_losses
from public.teams
where sport = 'NBA'
order by abbreviation;