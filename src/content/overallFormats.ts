import type { SportId } from '../contexts/SportContext';
import { colors } from '../theme/colors';

/** Stakes uses amber/gold — distinct from Classic blue, not alarm red. */
export const formatColors = {
  classic: colors.accent,
  classicBg: 'rgba(59, 130, 246, 0.14)',
  stakes: colors.statusAround,
  stakesStrong: '#ca8a04',
  stakesBg: colors.statusAroundBg,
  stakesBorder: 'rgba(234, 179, 8, 0.45)',
} as const;

const SPORT_FALLBACK_TEAM_COUNT: Record<SportId, number> = {
  NBA: 30,
  AFL: 18,
  NFL: 32,
};

export function resolveFormatTeamCount(
  sport: SportId | null | undefined,
  loadedTeamCount: number,
): number {
  if (loadedTeamCount > 0) {
    return loadedTeamCount;
  }
  if (sport && SPORT_FALLBACK_TEAM_COUNT[sport]) {
    return SPORT_FALLBACK_TEAM_COUNT[sport];
  }
  return 30;
}

function teamLabel(sport: SportId | null | undefined, count: number): string {
  if (sport === 'AFL') {
    return count === 1 ? '1 club' : `${count} clubs`;
  }
  return count === 1 ? '1 team' : `${count} teams`;
}

export function getClassicFormat(
  teamCount: number,
  sport?: SportId | null,
) {
  const count = teamCount > 0 ? teamCount : 30;
  const units = teamLabel(sport, count);
  return {
    title: 'Classic',
    tagline: '1 point per correct pick',
    bullets: [
      `O/U on all ${units}; line locks when you save.`,
      'On track or won: +1. Off track or lost: 0.',
      'Overall leaderboard; bonus picks break ties. Leagues use Classic only.',
    ],
  } as const;
}

export function getStakesFormat(
  teamCount: number,
  sport?: SportId | null,
) {
  const count = teamCount > 0 ? teamCount : 30;
  const units = teamLabel(sport, count);
  return {
    title: 'Stakes',
    tagline: 'Higher risk, separate leaderboard',
    bullets: [
      `Same ${units} picks as Classic — one O/U per team.`,
      'Choose stake 1, 2, or 3 on each pick.',
      'On track or won: +stake. Off track or lost: −stake. No bonus tiebreak.',
    ],
  } as const;
}