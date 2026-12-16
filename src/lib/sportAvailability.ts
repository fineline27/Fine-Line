import type { SportId } from '../contexts/SportContext';
import { isPickEditingLocked } from './seasonLock';

const NEW_USER_SPORT_PRIORITY: SportId[] = ['AFL', 'NBA'];

/** True when users can still edit O/U and bonus picks for this sport. */
export function isSportPicksOpen(sport: SportId): boolean {
  return !isPickEditingLocked(sport);
}

export function sortSportsForHome<T extends { id: SportId; available: boolean }>(options: T[]): T[] {
  return [...options].sort((a, b) => {
    if (a.available !== b.available) {
      return a.available ? -1 : 1;
    }
  const aOpen = a.available && isSportPicksOpen(a.id);
  const bOpen = b.available && isSportPicksOpen(b.id);
    if (aOpen !== bOpen) {
      return aOpen ? -1 : 1;
    }
    const ai = NEW_USER_SPORT_PRIORITY.indexOf(a.id);
    const bi = NEW_USER_SPORT_PRIORITY.indexOf(b.id);
    const aRank = ai === -1 ? 99 : ai;
    const bRank = bi === -1 ? 99 : bi;
    return aRank - bRank;
  });
}

export function sportHomeBadge(
  option: { id: SportId; available: boolean },
): 'coming_soon' | 'season_locked' | 'pick_now' | null {
  if (!option.available) {
    return 'coming_soon';
  }
  if (!isSportPicksOpen(option.id)) {
    return 'season_locked';
  }
  return 'pick_now';
}

/** Landing page: every sport is listed; tap through to preview picks (NFL is coming-soon). */
export function isSportListedOnLanding(sport: SportId): boolean {
  return sport === 'AFL' || sport === 'NBA' || sport === 'NFL';
}

export function landingSportDescription(
  option: { id: SportId; available: boolean; description: string },
  isReturning: boolean,
): string {
  if (option.id === 'NFL') {
    return '32 teams · win-total O/U · launching soon — preview what’s coming';
  }
  if (option.id === 'NBA' && !isSportPicksOpen('NBA')) {
    return '30 teams · season in progress · browse lines · picks locked for new seasons';
  }
  if (option.id === 'NBA') {
    return '30 teams · browse every line now · returning players pick after sign-in';
  }
  if (option.id === 'AFL' && isSportPicksOpen('AFL')) {
    return '18 clubs · tap to preview the full card · sign up to lock OVER / UNDER';
  }
  return option.description;
}

/** Home tab: new players can pick AFL; NBA is for returning Fine Line players. NFL stays disabled. */
export function isSportSelectableOnHome(
  sport: SportId,
  isReturning: boolean,
): boolean {
  if (sport === 'NFL') {
    return false;
  }
  if (sport === 'NBA') {
    return isReturning;
  }
  return sport === 'AFL';
}

export function sportHomeDescription(
  option: {
    id: SportId;
    available: boolean;
    description: string;
  },
  isReturning: boolean,
): string {
  if (option.id === 'NFL' || !option.available) {
    return option.description;
  }
  if (option.id === 'NBA' && !isReturning) {
    return 'Previous-season players only · start with AFL picks below';
  }
  if (option.id === 'NBA' && !isSportPicksOpen('NBA')) {
    return '30 teams · season in progress · picks locked · standings only';
  }
  if (option.id === 'AFL' && isSportPicksOpen('AFL')) {
    return '18 clubs · make your win-total picks now · 23-game season O/U';
  }
  return option.description;
}