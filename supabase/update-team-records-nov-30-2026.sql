-- NBA regular-season W-L through games of ~30 Nov 2026. Safe to re-run.
-- Run in Supabase SQL Editor after game nights; users pull to refresh in the app.

update public.teams t
set
  current_wins = v.w,
  current_losses = v.l
from (
  values
    -- Eastern Conference
    ('ATL', 13, 6),
    ('BOS', 12, 8),
    ('BKN', 5, 14),
    ('CHA', 4, 14),
    ('CHI', 7, 12),
    ('CLE', 9, 11),
    ('DET', 12, 7),
    ('IND', 6, 14),
    ('MIA', 12, 7),
    ('MIL', 3, 18),
    ('NYK', 12, 8),
    ('ORL', 9, 10),
    ('PHI', 16, 5),
    ('TOR', 8, 11),
    ('WAS', 7, 13),
    -- Western Conference
    ('DAL', 12, 7),
    ('DEN', 11, 7),
    ('GSW', 11, 9),
    ('HOU', 15, 5),
    ('LAC', 4, 15),
    ('LAL', 16, 4),
    ('MEM', 15, 6),
    ('MIN', 15, 6),
    ('NOP', 6, 15),
    ('OKC', 10, 10),
    ('PHX', 9, 10),
    ('POR', 14, 6),
    ('SAC', 2, 17),
    ('SAS', 17, 4),
    ('UTA', 4, 17)
) as v(abbreviation, w, l)
where t.abbreviation = v.abbreviation;

select abbreviation, name, current_wins, current_losses
from public.teams
where sport = 'NBA'
order by abbreviation;