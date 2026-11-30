-- AFL home-and-away win total O/U lines. Updates ou_line only; keeps records and picks.
-- Safe to re-run.

update public.teams set ou_line = 12.5 where sport = 'AFL' and abbreviation = 'ADE';
update public.teams set ou_line = 15.5 where sport = 'AFL' and abbreviation = 'BRI';
update public.teams set ou_line = 13.5 where sport = 'AFL' and abbreviation = 'CAR';
update public.teams set ou_line = 13.5 where sport = 'AFL' and abbreviation = 'COL';
update public.teams set ou_line = 3.5 where sport = 'AFL' and abbreviation = 'ESS';
update public.teams set ou_line = 15.5 where sport = 'AFL' and abbreviation = 'FRE';
update public.teams set ou_line = 11.5 where sport = 'AFL' and abbreviation = 'GCS';
update public.teams set ou_line = 15.5 where sport = 'AFL' and abbreviation = 'GEE';
update public.teams set ou_line = 9.5 where sport = 'AFL' and abbreviation = 'GWS';
update public.teams set ou_line = 16.5 where sport = 'AFL' and abbreviation = 'HAW';
update public.teams set ou_line = 11.5 where sport = 'AFL' and abbreviation = 'MEL';
update public.teams set ou_line = 10.5 where sport = 'AFL' and abbreviation = 'NTH';
update public.teams set ou_line = 6.5 where sport = 'AFL' and abbreviation = 'PA';
update public.teams set ou_line = 3.5 where sport = 'AFL' and abbreviation = 'RIC';
update public.teams set ou_line = 10.5 where sport = 'AFL' and abbreviation = 'STK';
update public.teams set ou_line = 14.5 where sport = 'AFL' and abbreviation = 'SYD';
update public.teams set ou_line = 6.5 where sport = 'AFL' and abbreviation = 'WCE';
update public.teams set ou_line = 14.5 where sport = 'AFL' and abbreviation = 'WB';

select abbreviation, name, ou_line
from public.teams
where sport = 'AFL'
order by abbreviation;