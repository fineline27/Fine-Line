import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { useSport } from '../contexts/SportContext';
import { fetchBonusBundleForSport, fetchSportPlayerMeta } from '../lib/sportLeaderboard';
import { computeStandings } from '../lib/rankings';
import { shouldAwardPickPoints } from '../lib/teamStatus';
import { fetchAllPredictionsForSport } from '../lib/predictions';
import type { Team } from '../types/team';

type RankState = {
  rank: number | null;
  totalPlayers: number;
  myScore: number;
  clinched: number;
  bonusScore: number;
  overCount: number;
  underCount: number;
  awardPoints: boolean;
  loading: boolean;
};

export function useOverallRank(teams: Team[]): RankState {
  const { user } = useAuth();
  const { sport } = useSport();
  const [state, setState] = useState<RankState>({
    rank: null,
    totalPlayers: 0,
    myScore: 0,
    clinched: 0,
    bonusScore: 0,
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
        bonusScore: 0,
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
      const [predictions, bonusBundle, playerMeta] = await Promise.all([
        fetchAllPredictionsForSport(sport),
        fetchBonusBundleForSport(sport),
        fetchSportPlayerMeta(sport),
      ]);
      const submittedUserIds = new Set(
        playerMeta.filter((m) => m.picks_submitted_at).map((m) => m.user_id),
      );
      const submittedPredictions = predictions.filter((p) => submittedUserIds.has(p.user_id));
      const bonus =
        bonusBundle.questions.length > 0
          ? { questions: bonusBundle.questions, answers: bonusBundle.answers }
          : undefined;
      const result = computeStandings(user.id, submittedPredictions, teams, bonus, undefined, awardPoints);
      setState({ ...result, loading: false });
    } catch {
      setState({
        rank: null,
        totalPlayers: 0,
        myScore: 0,
        clinched: 0,
        bonusScore: 0,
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
