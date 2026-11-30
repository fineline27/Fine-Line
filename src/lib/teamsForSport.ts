import type { SportId } from '../contexts/SportContext';
import type { Team } from '../types/team';

export const EXPECTED_TEAM_COUNT: Record<SportId, number> = {
  NBA: 30,
  AFL: 18,
  NFL: 0,
};

/** Teams that belong to the active sport and pass a light sanity check. */
export function teamsForSport(teams: Team[], sport: SportId | null): Team[] {
  if (!sport) {
    return [];
  }
  return teams.filter((t) => t.sport === sport);
}

export function teamsBelongToSport(teams: Team[], sport: SportId): boolean {
  if (teams.length === 0) {
    return true;
  }
  return teams.every((t) => t.sport === sport);
}