import type { SportId } from '../contexts/SportContext';
import type { BonusQuestionKey } from '../types/bonus';
import { AFL_PLAYER_OPTIONS, AFL_RISING_STAR_OPTIONS } from './aflPlayerOptions';
import { NBA_PLAYER_OPTIONS } from './nbaPlayerOptions';

export function getBonusPlayerOptions(
  sport: SportId,
  questionKey?: BonusQuestionKey | string | null,
): string[] {
  if (sport === 'AFL') {
    if (questionKey === 'afl_rising_star') {
      return AFL_RISING_STAR_OPTIONS;
    }
    return AFL_PLAYER_OPTIONS;
  }
  return NBA_PLAYER_OPTIONS;
}

export function allowCustomBonusPlayerName(sport: SportId): boolean {
  return sport === 'AFL';
}