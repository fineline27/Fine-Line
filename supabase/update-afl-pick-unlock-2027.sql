-- Open AFL O/U + bonus picks until 2027 Opening Round (matches app default lock).
-- Run in SQL Editor if AFL My picks shows "Season locked" but you want users to pick like NBA.

insert into public.app_settings (key, value)
values ('afl_season_pick_lock_at', '2027-03-11 08:30:00+00')
on conflict (key) do update set value = excluded.value;

select key, value from public.app_settings where key = 'afl_season_pick_lock_at';