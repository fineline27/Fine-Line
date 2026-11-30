import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { assertSupabaseConfig, getSupabaseProjectRef } from './supabaseConfig';
import { parseOuLine } from './formatOuLine';
import type { Team } from '../types/team';

function normalizeTeamRow(row: Team): Team {
  const ou = parseOuLine(row.ou_line);
  return {
    ...row,
    ou_line: Number.isFinite(ou) ? ou : 0,
    total_season_games: Number(row.total_season_games) || 0,
    current_wins: Number(row.current_wins) || 0,
    current_losses: Number(row.current_losses) || 0,
  };
}

let client: SupabaseClient | null = null;

export function resetSupabaseClient(): void {
  client = null;
}

export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    const { url, apiKey } = assertSupabaseConfig();
    client = createClient(url, apiKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            cache: 'no-store',
          }),
      },
    });
  }
  return client;
}

export function isSupabaseConfigured(): boolean {
  try {
    assertSupabaseConfig();
    return true;
  } catch {
    return false;
  }
}

const TEAM_COLUMNS =
  'id, sport, name, abbreviation, primary_color, secondary_color, total_season_games, ou_line, current_wins, current_losses';

const EXPECTED_TEAM_COUNT: Record<string, number> = {
  NBA: 30,
  AFL: 18,
};

function teamsSetupSqlHint(sport: string): string {
  if (sport === 'AFL') {
    return 'supabase/17a-afl-teams.sql (see AFL-SETUP.md)';
  }
  return 'supabase/add-missing-nba-teams.sql';
}

export async function fetchTeams(sport = 'NBA'): Promise<Team[]> {
  const supabase = getSupabaseClient();
  const projectRef = getSupabaseProjectRef() ?? 'unknown';
  const pageSize = 100;
  const allTeams: Team[] = [];
  let totalCount: number | null = null;
  let page = 0;

  while (true) {
    const from = page * pageSize;
    const to = from + pageSize - 1;
    const { data, error, count } = await supabase
      .from('teams')
      .select(TEAM_COLUMNS, { count: page === 0 ? 'exact' : undefined })
      .eq('sport', sport)
      .order('name')
      .range(from, to);

    if (error) {
      throw error;
    }

    if (page === 0 && count != null) {
      totalCount = count;
    }

    const batch = (data ?? []) as Team[];
    allTeams.push(...batch.map(normalizeTeamRow));

    if (batch.length < pageSize) {
      break;
    }
    page += 1;
  }

  if (totalCount != null && totalCount > allTeams.length) {
    throw new Error(
      `Project ${projectRef}: Supabase returned ${allTeams.length} of ${totalCount} teams. Check Data API max rows or RLS policies.`,
    );
  }

  const expectedCount = EXPECTED_TEAM_COUNT[sport];
  if (
    expectedCount != null &&
    allTeams.length > 0 &&
    allTeams.length < expectedCount
  ) {
    throw new Error(
      `Project ${projectRef}: only ${allTeams.length} ${sport} teams returned (expected ${expectedCount}). In Supabase SQL Editor run ${teamsSetupSqlHint(sport)}, then refresh.`,
    );
  }

  const missingLines = allTeams.filter((t) => !Number.isFinite(t.ou_line) || t.ou_line <= 0);
  if (missingLines.length > 0 && sport === 'AFL') {
    throw new Error(
      `Project ${projectRef}: ${missingLines.length} AFL club(s) have no O/U line in the database. In Supabase SQL Editor run supabase/update-ou-lines-afl-2026.sql (or re-run 17a-afl-teams.sql), then refresh.`,
    );
  }

  return allTeams;
}

