import { useCallback, useEffect, useState } from 'react';

import { useSport } from '../contexts/SportContext';
import { getErrorMessage } from '../lib/errors';
import { fetchTeams, isSupabaseConfigured } from '../lib/supabase';
import { teamsBelongToSport } from '../lib/teamsForSport';
import { useAsyncGeneration } from '../lib/useAsyncGeneration';
import type { Team } from '../types/team';

/** Run in Supabase SQL Editor when the app cannot read teams. */
export const TEAMS_RLS_SQL = `-- 1) Allow the API (anon) role to read the table
grant select on public.teams to anon, authenticated;

-- 2) RLS policy (skip if "Public read teams" already exists)
alter table public.teams enable row level security;

drop policy if exists "Public read teams" on public.teams;
create policy "Public read teams"
  on public.teams
  for select
  to anon, authenticated
  using (true);`;

type TeamsState = {
  teams: Team[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useTeams(): TeamsState {
  const { sport } = useSport();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { nextGeneration, isStale } = useAsyncGeneration(sport);

  const refresh = useCallback(async () => {
    if (!sport) {
      setTeams([]);
      setError(null);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured()) {
      setTeams([]);
      setError(
        'Supabase is not configured. Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY to .env in the project root, then restart with: npx expo start',
      );
      setLoading(false);
      return;
    }

    const generation = nextGeneration();
    setTeams([]);
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTeams(sport);
      if (isStale(generation)) {
        return;
      }
      if (!teamsBelongToSport(data, sport)) {
        throw new Error(`Loaded teams did not match ${sport}. Try again.`);
      }
      setTeams(data);
    } catch (err) {
      if (isStale(generation)) {
        return;
      }
      let message = getErrorMessage(err, 'Failed to load teams');
      if (message.toLowerCase().includes('no api key')) {
        message =
          'Supabase API key missing in the app bundle. Ensure EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY is in .env and restart Expo (npx expo start).';
      } else if (message.toLowerCase().includes('permission denied')) {
        message =
          'Supabase denied read access on teams. You need both GRANT SELECT for anon and an RLS policy — run the SQL below (safe if the policy already exists), then tap Try again.';
      }
      setError(message);
      setTeams([]);
    } finally {
      if (!isStale(generation)) {
        setLoading(false);
      }
    }
  }, [sport, nextGeneration, isStale]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { teams, loading, error, refresh };
}
