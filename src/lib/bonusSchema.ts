import type { SportId } from '../contexts/SportContext';

export const NBA_BONUS_SETUP_SQL_HINT =
  'Bonus tables are not set up yet. In Supabase SQL Editor, run supabase/05-bonus-questions.sql then supabase/06-mandatory-bonus-questions.sql, and refresh.';

export const AFL_BONUS_SETUP_SQL_HINT =
  'AFL bonus tiebreakers are missing. Run supabase/17c-afl-open-pool.sql (or 17a–17c in AFL-SETUP.md), then refresh.';

export const BONUS_SETUP_SQL_HINT = NBA_BONUS_SETUP_SQL_HINT;

export function bonusSetupSqlHint(sport: SportId | null | undefined): string {
  if (sport === 'AFL') {
    return AFL_BONUS_SETUP_SQL_HINT;
  }
  return NBA_BONUS_SETUP_SQL_HINT;
}

export function isBonusSetupError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('bonus_questions') ||
    lower.includes('bonus_answers') ||
    lower.includes('bonus_questions_enabled') ||
    lower.includes('permission denied for table bonus') ||
    (lower.includes('does not exist') && lower.includes('bonus'))
  );
}