import type { SportId } from '../contexts/SportContext';
import { isPickEditingLocked } from './seasonLock';
import type { Team, TeamStatus } from '../types/team';

export function seasonGamesPlayed(team: Team): number {
  return team.current_wins + team.current_losses;
}

export function seasonResultsStarted(team: Team): boolean {
  return seasonGamesPlayed(team) > 0;
}

/** Win-pace / on-track UI only after the sport's season is live (picks locked + results). */
export function shouldShowPickTracking(team: Team, sport: SportId): boolean {
  if (!isPickEditingLocked(sport)) {
    return false;
  }
  return seasonResultsStarted(team);
}

/** Classic/Stakes leaderboard points only after the season has live results. */
export function shouldAwardPickPoints(sport: SportId, teams: Team[]): boolean {
  if (!isPickEditingLocked(sport)) {
    return false;
  }
  return teams.some((t) => seasonResultsStarted(t));
}

export function calculateWinPace(team: Team): number {
  const gamesPlayed = team.current_wins + team.current_losses;
  if (gamesPlayed === 0) {
    return 0;
  }
  return (team.current_wins / gamesPlayed) * team.total_season_games;
}

export function getTeamStatus(team: Team): TeamStatus | null {
  if (!seasonResultsStarted(team)) {
    return null;
  }
  const winPace = calculateWinPace(team);
  const { ou_line: line } = team;

  return winPace >= line ? 'ON TRACK' : 'NEEDS WORK';
}

export function formatRecord(wins: number, losses: number): string {
  return `${wins}-${losses}`;
}

export function formatWinPace(team: Team): string {
  return calculateWinPace(team).toFixed(1);
}
