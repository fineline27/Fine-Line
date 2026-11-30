import { bonusPointsForUser } from './bonusScoring';
import {
  classicPointsForEvaluation,
  evaluatePick,
  pickIsClinched,
  stakesPointsForEvaluation,
} from './pickScoring';
import { clampConfidence } from '../types/confidence';
import type { BonusAnswerRow, BonusQuestion } from '../types/bonus';
import type { Team } from '../types/team';

export type PredictionRow = {
  user_id: string;
  team_id: string;
  pick: 'OVER' | 'UNDER';
  confidence_points?: number;
  locked_ou_line?: number | null;
};

type UserTeamPick = {
  side: 'over' | 'under';
  confidence: number;
  lockedOuLine?: number | null;
};

function countOverUnder(
  teamPicks: Map<string, UserTeamPick> | undefined,
  teamById: Map<string, Team>,
): { overCount: number; underCount: number } {
  if (!teamPicks) {
    return { overCount: 0, underCount: 0 };
  }
  let overCount = 0;
  let underCount = 0;
  for (const [teamId, { side }] of teamPicks) {
    if (!teamById.has(teamId)) {
      continue;
    }
    if (side === 'over') {
      overCount += 1;
    } else {
      underCount += 1;
    }
  }
  return { overCount, underCount };
}

function indexPredictions(predictions: PredictionRow[]): Map<string, Map<string, UserTeamPick>> {
  const picksByUser = new Map<string, Map<string, UserTeamPick>>();
  for (const row of predictions) {
    if (!picksByUser.has(row.user_id)) {
      picksByUser.set(row.user_id, new Map());
    }
    picksByUser.get(row.user_id)!.set(row.team_id, {
      side: row.pick === 'OVER' ? 'over' : 'under',
      confidence: row.confidence_points ?? 1,
      lockedOuLine: row.locked_ou_line,
    });
  }
  return picksByUser;
}

export type StandingsResult = {
  rank: number | null;
  totalPlayers: number;
  myScore: number;
  clinched: number;
  bonusScore: number;
  overCount: number;
  underCount: number;
  awardPoints: boolean;
};

export type LeaderboardEntry = {
  userId: string;
  displayName: string;
  score: number;
  bonusScore: number;
  clinched: number;
  overCount: number;
  underCount: number;
  awardPoints: boolean;
  rank: number;
  picksSubmitted: boolean;
  isMe: boolean;
};

/** One pick per team per user (latest row wins if duplicates exist). */
export function computeStandings(
  userId: string,
  predictions: PredictionRow[],
  teams: Team[],
  bonus?: { questions: BonusQuestion[]; answers: BonusAnswerRow[] },
  onlyUserIds?: ReadonlySet<string>,
  awardPoints = true,
): StandingsResult {
  const scopedPredictions = onlyUserIds
    ? predictions.filter((row) => onlyUserIds.has(row.user_id))
    : predictions;
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const picksByUser = indexPredictions(scopedPredictions);

  if (!awardPoints) {
    const { overCount, underCount } = countOverUnder(picksByUser.get(userId), teamById);
    const playerCount = onlyUserIds ? onlyUserIds.size : picksByUser.size;
    return {
      rank: null,
      totalPlayers: playerCount,
      myScore: 0,
      clinched: 0,
      bonusScore: 0,
      overCount,
      underCount,
      awardPoints: false,
    };
  }

  const scores = new Map<string, number>();
  const clinched = new Map<string, number>();

  for (const [uid, teamPicks] of picksByUser) {
    let total = 0;
    let clinchedCount = 0;
    for (const [teamId, { side, lockedOuLine }] of teamPicks) {
      const team = teamById.get(teamId);
      if (!team) {
        continue;
      }
      const evaluation = evaluatePick(team, side, lockedOuLine);
      total += classicPointsForEvaluation(evaluation);
      if (pickIsClinched(evaluation)) {
        clinchedCount += 1;
      }
    }
    scores.set(uid, total);
    clinched.set(uid, clinchedCount);
  }

  const bonusQuestions = bonus?.questions ?? [];
  const bonusAnswers = bonus?.answers ?? [];
  const bonusByUser = new Map<string, number>();
  for (const uid of scores.keys()) {
    bonusByUser.set(uid, bonusPointsForUser(uid, bonusQuestions, bonusAnswers));
  }

  const myScore = scores.get(userId) ?? 0;
  const myClinched = clinched.get(userId) ?? 0;
  const myBonus = bonusByUser.get(userId) ?? 0;
  const sorted = [...scores.entries()].sort(
    (a, b) =>
      b[1] - a[1] ||
      (bonusByUser.get(b[0]) ?? 0) - (bonusByUser.get(a[0]) ?? 0) ||
      (clinched.get(b[0]) ?? 0) - (clinched.get(a[0]) ?? 0),
  );
  const rankIndex = sorted.findIndex(([id]) => id === userId);
  const rank = rankIndex >= 0 ? rankIndex + 1 : null;

  const myCounts = countOverUnder(picksByUser.get(userId), teamById);

  return {
    rank,
    totalPlayers: sorted.length,
    myScore,
    clinched: myClinched,
    bonusScore: myBonus,
    overCount: myCounts.overCount,
    underCount: myCounts.underCount,
    awardPoints: true,
  };
}

export function computeConfidenceStandings(
  userId: string,
  predictions: PredictionRow[],
  teams: Team[],
  onlyUserIds?: ReadonlySet<string>,
  awardPoints = true,
): Omit<StandingsResult, 'bonusScore'> & { bonusScore: 0 } {
  const scopedPredictions = onlyUserIds
    ? predictions.filter((row) => onlyUserIds.has(row.user_id))
    : predictions;
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const picksByUser = indexPredictions(scopedPredictions);

  if (!awardPoints) {
    const { overCount, underCount } = countOverUnder(picksByUser.get(userId), teamById);
    const playerCount = onlyUserIds ? onlyUserIds.size : picksByUser.size;
    return {
      rank: null,
      totalPlayers: playerCount,
      myScore: 0,
      clinched: 0,
      bonusScore: 0,
      overCount,
      underCount,
      awardPoints: false,
    };
  }

  const scores = new Map<string, number>();
  const clinched = new Map<string, number>();

  for (const [uid, teamPicks] of picksByUser) {
    let total = 0;
    let clinchedCount = 0;
    for (const [teamId, { side, confidence, lockedOuLine }] of teamPicks) {
      const team = teamById.get(teamId);
      if (!team) {
        continue;
      }
      const evaluation = evaluatePick(team, side, lockedOuLine);
      total += stakesPointsForEvaluation(evaluation, clampConfidence(confidence));
      if (pickIsClinched(evaluation)) {
        clinchedCount += 1;
      }
    }
    scores.set(uid, total);
    clinched.set(uid, clinchedCount);
  }

  const myScore = scores.get(userId) ?? 0;
  const myClinched = clinched.get(userId) ?? 0;
  const sorted = [...scores.entries()].sort(
    (a, b) => b[1] - a[1] || (clinched.get(b[0]) ?? 0) - (clinched.get(a[0]) ?? 0),
  );
  const rankIndex = sorted.findIndex(([id]) => id === userId);
  const rank = rankIndex >= 0 ? rankIndex + 1 : null;

  const myCounts = countOverUnder(picksByUser.get(userId), teamById);

  return {
    rank,
    totalPlayers: sorted.length,
    myScore,
    clinched: myClinched,
    bonusScore: 0,
    overCount: myCounts.overCount,
    underCount: myCounts.underCount,
    awardPoints: true,
  };
}

export function computeLeaderboard(
  currentUserId: string,
  predictions: PredictionRow[],
  teams: Team[],
  members: Array<{ user_id: string; display_name: string | null; picks_submitted_at: string | null }>,
  bonus?: { questions: BonusQuestion[]; answers: BonusAnswerRow[] },
  awardPoints = true,
): LeaderboardEntry[] {
  const submittedMembers = members.filter((m) => m.picks_submitted_at);
  const submittedMemberIds = new Set(submittedMembers.map((m) => m.user_id));
  const filteredPredictions = predictions.filter((p) => submittedMemberIds.has(p.user_id));
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const picksByUser = indexPredictions(filteredPredictions);

  const scored = submittedMembers.map((member) => {
    const teamPicks = picksByUser.get(member.user_id);
  const { overCount, underCount } = countOverUnder(teamPicks, teamById);
    let score = 0;
    let clinched = 0;
    if (awardPoints && teamPicks) {
      for (const [teamId, { side, lockedOuLine }] of teamPicks) {
        const team = teamById.get(teamId);
        if (!team) {
          continue;
        }
        const evaluation = evaluatePick(team, side, lockedOuLine);
        score += classicPointsForEvaluation(evaluation);
        if (pickIsClinched(evaluation)) {
          clinched += 1;
        }
      }
    }
    const bonusScore = awardPoints
      ? bonusPointsForUser(member.user_id, bonus?.questions ?? [], bonus?.answers ?? [])
      : 0;
    return {
      userId: member.user_id,
      displayName: member.display_name?.trim() || 'Player',
      score,
      bonusScore,
      clinched,
      overCount,
      underCount,
      awardPoints,
      rank: 0,
      picksSubmitted: true,
      isMe: member.user_id === currentUserId,
    };
  });

  if (awardPoints) {
    scored.sort(
      (a, b) =>
        b.score - a.score ||
        b.bonusScore - a.bonusScore ||
        b.clinched - a.clinched ||
        a.displayName.localeCompare(b.displayName),
    );

    let lastScore: number | null = null;
    let lastRank = 0;
    scored.forEach((entry, index) => {
      if (lastScore !== entry.score) {
        lastRank = index + 1;
        lastScore = entry.score;
      }
      entry.rank = lastRank;
    });
  } else {
    scored.sort((a, b) => a.displayName.localeCompare(b.displayName));
    scored.forEach((entry) => {
      entry.rank = 0;
    });
  }

  return scored;
}

export function computeConfidenceLeaderboard(
  currentUserId: string,
  predictions: PredictionRow[],
  teams: Team[],
  members: Array<{ user_id: string; display_name: string | null; picks_submitted_at: string | null }>,
  awardPoints = true,
): LeaderboardEntry[] {
  const submittedMembers = members.filter((m) => m.picks_submitted_at);
  const submittedMemberIds = new Set(submittedMembers.map((m) => m.user_id));
  const filteredPredictions = predictions.filter((p) => submittedMemberIds.has(p.user_id));
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const picksByUser = indexPredictions(filteredPredictions);

  const scored = submittedMembers.map((member) => {
    const teamPicks = picksByUser.get(member.user_id);
    const { overCount, underCount } = countOverUnder(teamPicks, teamById);
    let score = 0;
    let clinched = 0;
    if (awardPoints && teamPicks) {
      for (const [teamId, { side, confidence, lockedOuLine }] of teamPicks) {
        const team = teamById.get(teamId);
        if (!team) {
          continue;
        }
        const evaluation = evaluatePick(team, side, lockedOuLine);
        score += stakesPointsForEvaluation(evaluation, clampConfidence(confidence));
        if (pickIsClinched(evaluation)) {
          clinched += 1;
        }
      }
    }
    return {
      userId: member.user_id,
      displayName: member.display_name?.trim() || 'Player',
      score,
      bonusScore: 0,
      clinched,
      overCount,
      underCount,
      awardPoints,
      rank: 0,
      picksSubmitted: true,
      isMe: member.user_id === currentUserId,
    };
  });

  if (awardPoints) {
    scored.sort(
      (a, b) =>
        b.score - a.score ||
        b.clinched - a.clinched ||
        a.displayName.localeCompare(b.displayName),
    );

    let lastScore: number | null = null;
    let lastRank = 0;
    scored.forEach((entry, index) => {
      if (lastScore !== entry.score) {
        lastRank = index + 1;
        lastScore = entry.score;
      }
      entry.rank = lastRank;
    });
  } else {
    scored.sort((a, b) => a.displayName.localeCompare(b.displayName));
    scored.forEach((entry) => {
      entry.rank = 0;
    });
  }

  return scored;
}
