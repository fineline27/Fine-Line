import type { SportId } from '../contexts/SportContext';
import { AFL_PLAYER_OPTIONS } from './aflPlayerOptions';
import { NBA_PLAYER_OPTIONS } from './nbaPlayerOptions';

export function getBonusPlayerOptions(sport: SportId): string[] {
  if (sport === 'AFL') {
    return AFL_PLAYER_OPTIONS;
  }
  return NBA_PLAYER_OPTIONS;
}

export function allowCustomBonusPlayerName(sport: SportId): boolean {
  return sport === 'AFL';
}