import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { fetchIsReturningPlayer } from '../lib/returningPlayer';
import { useAuth } from './AuthContext';

export type SportId = 'NBA' | 'NFL' | 'AFL';

export type SportOption = {
  id: SportId;
  label: string;
  description: string;
  available: boolean;
};

export const SPORT_OPTIONS: SportOption[] = [
  {
    id: 'NBA',
    label: 'NBA',
    description: '30 teams · 82-game season O/U',
    available: true,
  },
  {
    id: 'NFL',
    label: 'NFL',
    description: 'Coming soon',
    available: false,
  },
  {
    id: 'AFL',
    label: 'AFL',
    description: '18 clubs · 23-game season O/U',
    available: true,
  },
];

const SPORT_STORAGE_KEY = '@fine_line/selected_sport';

type SportContextValue = {
  /** Active sport for picks and leagues (restored from storage when valid). */
  sport: SportId | null;
  /** Last saved sport for Home highlighting when nothing active yet. */
  savedSport: SportId | null;
  isLoading: boolean;
  setSport: (sport: SportId) => Promise<void>;
  clearSport: () => Promise<void>;
};

const SportContext = createContext<SportContextValue | null>(null);

async function resolveActiveSportFromStorage(stored: string | null): Promise<SportId | null> {
  const storedOption = SPORT_OPTIONS.find((o) => o.id === stored);
  if (!storedOption?.available) {
    return null;
  }
  if (storedOption.id === 'NBA' && !(await fetchIsReturningPlayer())) {
    return null;
  }
  return storedOption.id;
}

function resolveSavedSportHint(stored: string | null): SportId | null {
  const storedOption = SPORT_OPTIONS.find((o) => o.id === stored);
  return storedOption?.available ? storedOption.id : null;
}

export function SportProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [sport, setSportState] = useState<SportId | null>(null);
  const [savedSport, setSavedSportState] = useState<SportId | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!userId) {
        if (!cancelled) {
          setSportState(null);
          setSavedSportState(null);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      try {
        const stored = await AsyncStorage.getItem(SPORT_STORAGE_KEY);
        const hint = resolveSavedSportHint(stored);
        const active = await resolveActiveSportFromStorage(stored);
        if (!cancelled) {
          setSavedSportState(hint);
          setSportState(active);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const setSport = useCallback(
    async (next: SportId) => {
      const option = SPORT_OPTIONS.find((o) => o.id === next);
      if (!option?.available) {
        return;
      }
      if (!userId) {
        if (next === 'NFL') {
          setSavedSportState(next);
          setSportState(next);
          return;
        }
        if (!option.available) {
          return;
        }
        setSavedSportState(next);
        setSportState(next);
        return;
      }
      if (next === 'NBA') {
        const returning = await fetchIsReturningPlayer();
        if (!returning) {
          return;
        }
      }
      await AsyncStorage.setItem(SPORT_STORAGE_KEY, next);
      setSavedSportState(next);
      setSportState(next);
    },
    [userId],
  );

  const clearSport = useCallback(async () => {
    setSportState(null);
    setSavedSportState(null);
    await AsyncStorage.removeItem(SPORT_STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({ sport, savedSport, isLoading, setSport, clearSport }),
    [sport, savedSport, isLoading, setSport, clearSport],
  );

  return <SportContext.Provider value={value}>{children}</SportContext.Provider>;
}

export function useSport(): SportContextValue {
  const ctx = useContext(SportContext);
  if (!ctx) {
    throw new Error('useSport must be used within SportProvider');
  }
  return ctx;
}
