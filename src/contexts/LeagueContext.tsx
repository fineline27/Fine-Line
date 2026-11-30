import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { useAuth } from './AuthContext';
import { useSport } from './SportContext';
import { getErrorMessage } from '../lib/errors';
import { syncDisplayNameAcrossLeagues } from '../lib/leagueMembers';
import { fetchMyLeagues } from '../lib/leagues';
import { LEAGUE_POOL_FIX_HINT } from '../lib/leagueFixHint';
import { ensureAllOpenPoolMemberships, OPEN_POOL_INVITE } from '../lib/openPool';
import type { SportId } from './SportContext';
import type { League } from '../types/league';

const LEGACY_ACTIVE_LEAGUE_KEY = '@fine_line/active_league_id';

function activeLeagueStorageKey(sport: SportId): string {
  return `@fine_line/active_league_id/${sport}`;
}

type LeagueContextValue = {
  leagues: League[];
  activeLeague: League | null;
  isLoading: boolean;
  poolError: string | null;
  refreshLeagues: () => Promise<void>;
  setActiveLeagueId: (leagueId: string) => Promise<void>;
};

const LeagueContext = createContext<LeagueContextValue | null>(null);

export function LeagueProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { sport } = useSport();
  const [leagues, setLeagues] = useState<League[]>([]);
  const [activeLeagueId, setActiveLeagueIdState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [poolError, setPoolError] = useState<string | null>(null);

  const refreshLeagues = useCallback(async () => {
    if (!user) {
      setLeagues([]);
      setActiveLeagueIdState(null);
      setPoolError(null);
      setIsLoading(false);
      return;
    }

    if (!sport) {
      setLeagues([]);
      setActiveLeagueIdState(null);
      setPoolError(null);
      setIsLoading(false);
      return;
    }

    setLeagues([]);
    setActiveLeagueIdState(null);
    setIsLoading(true);
    setPoolError(null);
    try {
      try {
        await ensureAllOpenPoolMemberships();
        await syncDisplayNameAcrossLeagues().catch(() => undefined);
      } catch (err) {
        setPoolError(getErrorMessage(err, 'Could not join overall pool'));
      }

      const list = await fetchMyLeagues();
      const forSport = list.filter((l) => (l.sport ?? 'NBA') === sport);
      setLeagues(forSport);

      const openPool = forSport.find((l) => l.invite_code === OPEN_POOL_INVITE[sport]);

      const sportKey = activeLeagueStorageKey(sport);
      let stored = await AsyncStorage.getItem(sportKey);
      if (!stored) {
        const legacy = await AsyncStorage.getItem(LEGACY_ACTIVE_LEAGUE_KEY);
        if (legacy && forSport.some((l) => l.id === legacy)) {
          stored = legacy;
          await AsyncStorage.setItem(sportKey, legacy);
        }
      }
      const storedValid = stored && forSport.some((l) => l.id === stored);
      const nextId = storedValid ? stored : openPool?.id ?? forSport[0]?.id ?? null;
      setActiveLeagueIdState(nextId);
      if (nextId && nextId !== stored) {
        await AsyncStorage.setItem(sportKey, nextId);
      }
    } catch (err) {
      const message = getErrorMessage(err, 'Could not load your leagues');
      setPoolError((prev) => prev ?? `${message} ${LEAGUE_POOL_FIX_HINT}`);
    } finally {
      setIsLoading(false);
    }
  }, [user, sport]);

  useEffect(() => {
    void refreshLeagues();
  }, [refreshLeagues]);

  const setActiveLeagueId = useCallback(
    async (leagueId: string) => {
      setActiveLeagueIdState(leagueId);
      if (sport) {
        await AsyncStorage.setItem(activeLeagueStorageKey(sport), leagueId);
      }
    },
    [sport],
  );

  const activeLeague = useMemo(() => {
    const league = leagues.find((l) => l.id === activeLeagueId) ?? null;
    if (!league || !sport) {
      return null;
    }
    if ((league.sport ?? 'NBA') !== sport) {
      return null;
    }
    return league;
  }, [leagues, activeLeagueId, sport]);

  const value = useMemo(
    () => ({
      leagues,
      activeLeague,
      isLoading,
      poolError,
      refreshLeagues,
      setActiveLeagueId,
    }),
    [leagues, activeLeague, isLoading, poolError, refreshLeagues, setActiveLeagueId],
  );

  return <LeagueContext.Provider value={value}>{children}</LeagueContext.Provider>;
}

export function useLeague(): LeagueContextValue {
  const ctx = useContext(LeagueContext);
  if (!ctx) {
    throw new Error('useLeague must be used within LeagueProvider');
  }
  return ctx;
}
