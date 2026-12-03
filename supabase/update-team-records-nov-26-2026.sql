-- NBA regular-season W-L through games of ~26 Nov 2026. Safe to re-run.
-- Run in Supabase SQL Editor after game nights; users pull to refresh in the app.

update public.teams t
set
  current_wins = v.w,
  current_losses = v.l
from (
  values
    -- Eastern Conference
    ('ATL', 11, 6),
    ('BOS', 12, 6),
    ('BKN', 4, 13),
    ('CHA', 4, 13),
    ('CHI', 6, 12),
    ('CLE', 9, 10),
    ('DET', 11, 6),
    ('IND', 6, 12),
    ('MIA', 10, 7),
    ('MIL', 2, 17),
    ('NYK', 12, 6),
    ('ORL', 7, 10),
    ('PHI', 15, 4),
    ('TOR', 6, 11),
    ('WAS', 7, 12),
    -- Western Conference
    ('DAL', 11, 7),
    ('DEN', 10, 6),
    ('GSW', 10, 8),
    ('HOU', 14, 5),
    ('LAC', 4, 13),
    ('LAL', 15, 3),
    ('MEM', 14, 5),
    ('MIN', 14, 5),
    ('NOP', 5, 14),
    ('OKC', 10, 9),
    ('PHX', 9, 8),
    ('POR', 12, 6),
    ('SAC', 2, 16),
    ('SAS', 15, 4),
    ('UTA', 3, 16)
) as v(abbreviation, w, l)
where t.abbreviation = v.abbreviation;

select abbreviation, name, current_wins, current_losses
from public.teams
where sport = 'NBA'
order by abbreviation;