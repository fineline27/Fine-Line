import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { useSport } from '../contexts/SportContext';
import { computeConfidenceStandings } from '../lib/rankings';
import { shouldAwardPickPoints } from '../lib/teamStatus';
import { fetchAllPredictionsForSport } from '../lib/predictions';
import { fetchSportPlayerMeta } from '../lib/sportLeaderboard';
import type { Team } from '../types/team';

type RankState = {
  rank: number | null;
  totalPlayers: number;
  myScore: number;
  clinched: number;
  overCount: number;
  underCount: number;
  awardPoints: boolean;
  loading: boolean;
};

export function useOverallConfidenceRank(teams: Team[]): RankState {
  const { user } = useAuth();
  const { sport } = useSport();
  const [state, setState] = useState<RankState>({
    rank: null,
    totalPlayers: 0,
    myScore: 0,
    clinched: 0,
    overCount: 0,
    underCount: 0,
    awardPoints: true,
    loading: true,
  });

  const refresh = useCallback(async () => {
    if (!user || !sport || teams.length === 0) {
      setState({
        rank: null,
        totalPlayers: 0,
        myScore: 0,
        clinched: 0,
        overCount: 0,
        underCount: 0,
        awardPoints: true,
        loading: false,
      });
      return;
    }

    setState((s) => ({ ...s, loading: true }));
    const awardPoints = shouldAwardPickPoints(sport, teams);

    try {
      const [predictions, playerMeta] = await Promise.all([
        fetchAllPredictionsForSport(sport),
        fetchSportPlayerMeta(sport),
      ]);
      const submittedUserIds = new Set(
        playerMeta.filter((m) => m.picks_submitted_at).map((m) => m.user_id),
      );
      const submittedPredictions = predictions.filter((p) => submittedUserIds.has(p.user_id));
      const result = computeConfidenceStandings(
        user.id,
        submittedPredictions,
        teams,
        undefined,
        awardPoints,
      );
      setState({
        rank: result.rank,
        totalPlayers: result.totalPlayers,
        myScore: result.myScore,
        clinched: result.clinched,
        overCount: result.overCount,
        underCount: result.underCount,
        awardPoints: result.awardPoints,
        loading: false,
      });
    } catch {
      setState({
        rank: null,
        totalPlayers: 0,
        myScore: 0,
        clinched: 0,
        overCount: 0,
        underCount: 0,
        awardPoints: true,
        loading: false,
      });
    }
  }, [user, sport, teams]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return state;
}
