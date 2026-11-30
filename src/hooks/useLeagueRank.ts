import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { useLeague } from '../contexts/LeagueContext';
import {
  fetchBonusAnswersForLeague,
  fetchBonusQuestionsForLeague,
} from '../lib/bonusQuestions';
import { fetchLeagueMembers } from '../lib/leagueMembers';
import { computeStandings } from '../lib/rankings';
import { shouldAwardPickPoints } from '../lib/teamStatus';
import { useSport } from '../contexts/SportContext';
import { fetchAllPredictionsInLeague } from '../lib/predictions';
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

export function useLeagueRank(teams: Team[], picksSubmitted: boolean): RankState {
  const { user } = useAuth();
  const { sport } = useSport();
  const { activeLeague } = useLeague();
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
    if (!user || !activeLeague || !sport || teams.length === 0) {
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
      const members = await fetchLeagueMembers(activeLeague.id);
      const submittedMembers = members.filter((m) => m.picks_submitted_at);
      const submittedCount = submittedMembers.length;
      const submittedUserIds = new Set(submittedMembers.map((m) => m.user_id));
      let bonusBundle: { questions: Awaited<ReturnType<typeof fetchBonusQuestionsForLeague>>; answers: Awaited<ReturnType<typeof fetchBonusAnswersForLeague>> } | undefined;
      try {
        bonusBundle = {
          questions: await fetchBonusQuestionsForLeague(activeLeague.id),
          answers: await fetchBonusAnswersForLeague(activeLeague.id),
        };
      } catch {
        bonusBundle = undefined;
      }

      if (!picksSubmitted) {
        const ownPredictions = await fetchAllPredictionsInLeague(activeLeague.id);
        const mineOnly = ownPredictions.filter((p) => p.user_id === user.id);
        const result = computeStandings(user.id, mineOnly, teams, bonusBundle, undefined, awardPoints);
        setState({
          rank: null,
          totalPlayers: submittedCount,
          myScore: result.myScore,
          clinched: result.clinched,
          bonusScore: result.bonusScore,
          overCount: result.overCount,
          underCount: result.underCount,
          awardPoints: result.awardPoints,
          loading: false,
        });
        return;
      }

      const predictions = await fetchAllPredictionsInLeague(activeLeague.id);
      const submittedPredictions = predictions.filter((p) => submittedUserIds.has(p.user_id));
      const result = computeStandings(user.id, submittedPredictions, teams, bonusBundle, undefined, awardPoints);
      setState({
        ...result,
        totalPlayers: submittedCount,
        loading: false,
      });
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
  }, [user, activeLeague, sport, teams, picksSubmitted]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return state;
}
