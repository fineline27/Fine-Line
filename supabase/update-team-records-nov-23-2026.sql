-- NBA regular-season W-L through games of ~23 Nov 2026. Safe to re-run.
-- Run in Supabase SQL Editor after game nights; users pull to refresh in the app.

update public.teams t
set
  current_wins = v.w,
  current_losses = v.l
from (
  values
    -- Eastern Conference
    ('ATL', 11, 6),
    ('BOS', 11, 6),
    ('BKN', 3, 12),
    ('CHA', 4, 11),
    ('CHI', 4, 12),
    ('CLE', 9, 8),
    ('DET', 10, 6),
    ('IND', 5, 12),
    ('MIA', 10, 6),
    ('MIL', 1, 16),
    ('NYK', 11, 6),
    ('ORL', 7, 9),
    ('PHI', 14, 3),
    ('TOR', 6, 10),
    ('WAS', 7, 11),
    -- Western Conference
    ('DAL', 10, 7),
    ('DEN', 10, 5),
    ('GSW', 9, 8),
    ('HOU', 12, 5),
    ('LAC', 4, 11),
    ('LAL', 14, 3),
    ('MEM', 12, 5),
    ('MIN', 12, 5),
    ('NOP', 5, 13),
    ('OKC', 10, 7),
    ('PHX', 8, 7),
    ('POR', 10, 6),
    ('SAC', 2, 14),
    ('SAS', 14, 3),
    ('UTA', 3, 15)
) as v(abbreviation, w, l)
where t.abbreviation = v.abbreviation;

select abbreviation, name, current_wins, current_losses
from public.teams
where sport = 'NBA'
order by abbreviation;