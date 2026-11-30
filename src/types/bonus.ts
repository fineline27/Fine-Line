export type NbaBonusQuestionKey = 'nba_mvp' | 'nba_champion' | 'nba_roy';
export type AflBonusQuestionKey = 'afl_brownlow' | 'afl_premier' | 'afl_rising_star';
export type BonusQuestionKey = NbaBonusQuestionKey | AflBonusQuestionKey;

export type BonusQuestion = {
  id: string;
  league_id: string;
  question_key: BonusQuestionKey | null;
  question_text: string;
  points_worth: number;
  winning_answer: string | null;
};

export type BonusAnswerRow = {
  question_id: string;
  user_id: string;
  user_answer: string;
  is_correct: boolean | null;
};

export const NBA_BONUS_QUESTION_TEMPLATES: Array<{
  key: NbaBonusQuestionKey;
  question_text: string;
  points_worth: number;
}> = [
  { key: 'nba_mvp', question_text: 'NBA MVP?', points_worth: 1 },
  { key: 'nba_champion', question_text: 'NBA Champion?', points_worth: 1 },
  { key: 'nba_roy', question_text: 'Rookie of the Year?', points_worth: 1 },
];

export const AFL_BONUS_QUESTION_TEMPLATES: Array<{
  key: AflBonusQuestionKey;
  question_text: string;
  points_worth: number;
}> = [
  { key: 'afl_brownlow', question_text: 'Brownlow Medallist?', points_worth: 1 },
  { key: 'afl_premier', question_text: 'AFL Premiers?', points_worth: 1 },
  { key: 'afl_rising_star', question_text: 'Rising Star?', points_worth: 1 },
];

export function bonusTemplatesForSport(sport: string): Array<{
  key: BonusQuestionKey;
  question_text: string;
  points_worth: number;
}> {
  if (sport === 'AFL') {
    return AFL_BONUS_QUESTION_TEMPLATES;
  }
  return NBA_BONUS_QUESTION_TEMPLATES;
}
