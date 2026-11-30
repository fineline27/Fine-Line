import Constants from 'expo-constants';

import type { SportId } from '../contexts/SportContext';

/** First NBA tip 5:30 am ACDT Wed 21 Oct 2026 → 2026-10-20T19:00:00.000Z */
const DEFAULT_NBA_LOCK_ISO = '2026-10-20T19:00:00.000Z';
/** AFL 2027 Opening Round first bounce (7:30 pm AEDT Thu 11 Mar 2027) — picks lock like NBA preseason. */
const DEFAULT_AFL_LOCK_ISO = '2027-03-11T08:30:00.000Z';

type ExpoExtra = {
  nbaSeasonLockIso?: string;
  aflSeasonLockIso?: string;
};

function readEnv(key: string): string | undefined {
  if (typeof process === 'undefined') {
    return undefined;
  }
  const value = process.env?.[key]?.trim();
  return value || undefined;
}

function lockIsoForSport(sport: SportId): string {
  const extra = Constants.expoConfig?.extra as ExpoExtra | undefined;
  if (sport === 'AFL') {
    const fromExtra = extra?.aflSeasonLockIso?.trim();
    if (fromExtra) {
      return fromExtra;
    }
    return readEnv('EXPO_PUBLIC_AFL_SEASON_LOCK_ISO') ?? DEFAULT_AFL_LOCK_ISO;
  }
  const fromExtra = extra?.nbaSeasonLockIso?.trim();
  if (fromExtra) {
    return fromExtra;
  }
  return readEnv('EXPO_PUBLIC_NBA_SEASON_LOCK_ISO') ?? DEFAULT_NBA_LOCK_ISO;
}

export function getSeasonLockDate(sport: SportId): Date {
  const parsed = new Date(lockIsoForSport(sport));
  const fallback = sport === 'AFL' ? DEFAULT_AFL_LOCK_ISO : DEFAULT_NBA_LOCK_ISO;
  if (Number.isNaN(parsed.getTime())) {
    return new Date(fallback);
  }
  return parsed;
}

/** @deprecated Use getSeasonLockDate('NBA') */
export function getNbaSeasonLockDate(): Date {
  return getSeasonLockDate('NBA');
}

export function isPickEditingLocked(sport: SportId, now = new Date()): boolean {
  return now.getTime() >= getSeasonLockDate(sport).getTime();
}

/** @deprecated Use isPickEditingLocked('NBA') */
export function isNbaPickEditingLocked(now = new Date()): boolean {
  return isPickEditingLocked('NBA', now);
}

export function msUntilSeasonLock(sport: SportId, now = new Date()): number {
  return Math.max(0, getSeasonLockDate(sport).getTime() - now.getTime());
}

/** @deprecated Use msUntilSeasonLock('NBA') */
export function msUntilNbaSeasonLock(now = new Date()): number {
  return msUntilSeasonLock('NBA', now);
}

export function formatSeasonLockCountdown(msRemaining: number): string {
  if (msRemaining <= 0) {
    return 'Season started — picks locked';
  }
  const totalSeconds = Math.floor(msRemaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m until picks lock`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m until picks lock`;
  }
  return `${minutes}m until picks lock`;
}

export function formatSeasonLockLocalDate(sport: SportId): string {
  return getSeasonLockDate(sport).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  });
}

export function firstGameStartedMessage(sport: SportId): string {
  if (sport === 'AFL') {
    return 'The first AFL games have started. Your O/U and bonus picks can no longer be changed.';
  }
  return 'The first NBA games have started. Your O/U and bonus picks can no longer be changed.';
}