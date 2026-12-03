-- NBA regular-season W-L through games of ~3 Dec 2026. Safe to re-run.
-- Run in Supabase SQL Editor after game nights; users pull to refresh in the app.

update public.teams t
set
  current_wins = v.w,
  current_losses = v.l
from (
  values
    -- Eastern Conference
    ('ATL', 13, 8),
    ('BOS', 14, 8),
    ('BKN', 6, 15),
    ('CHA', 5, 15),
    ('CHI', 8, 12),
    ('CLE', 9, 12),
    ('DET', 14, 7),
    ('IND', 8, 14),
    ('MIA', 13, 7),
    ('MIL', 5, 18),
    ('NYK', 12, 10),
    ('ORL', 10, 10),
    ('PHI', 18, 5),
    ('TOR', 8, 13),
    ('WAS', 7, 14),
    -- Western Conference
    ('DAL', 12, 9),
    ('DEN', 11, 9),
    ('GSW', 11, 10),
    ('HOU', 17, 5),
    ('LAC', 5, 16),
    ('LAL', 17, 5),
    ('MEM', 15, 8),
    ('MIN', 17, 6),
    ('NOP', 7, 16),
    ('OKC', 11, 11),
    ('PHX', 10, 11),
    ('POR', 14, 7),
    ('SAC', 2, 19),
    ('SAS', 18, 5),
    ('UTA', 5, 17)
) as v(abbreviation, w, l)
where t.abbreviation = v.abbreviation;

select abbreviation, name, current_wins, current_losses
from public.teams
where sport = 'NBA'
order by abbreviation;