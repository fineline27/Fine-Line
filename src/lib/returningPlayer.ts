import { isOpenPoolInviteCode } from './openPool';
import { getSupabaseClient } from './supabase';

/** Accounts created before Home sport-picker shipped count as returning (NBA season in progress). */
const RETURNING_ACCOUNT_CUTOVER_ISO = '2026-11-30T00:00:00.000Z';

/**
 * Prior NBA / Fine Line players (picks, submit, private leagues, or pre-AFL account).
 * New sign-ups with only auto pool membership stay false.
 */
export async function fetchIsReturningPlayer(): Promise<boolean> {
  const supabase = getSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return false;
  }

  const createdAt = user.created_at ? new Date(user.created_at).getTime() : Number.NaN;
  if (
    Number.isFinite(createdAt) &&
    createdAt < new Date(RETURNING_ACCOUNT_CUTOVER_ISO).getTime()
  ) {
    return true;
  }

  const { count: predictionCount, error: predictionError } = await supabase
    .from('team_predictions')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id);
  if (!predictionError && (predictionCount ?? 0) > 0) {
    return true;
  }

  const { data: memberships, error: memberError } = await supabase
    .from('league_members')
    .select('picks_submitted_at, leagues(invite_code)')
    .eq('user_id', user.id);
  if (memberError || !memberships?.length) {
    return false;
  }

  for (const row of memberships) {
    if (row.picks_submitted_at) {
      return true;
    }
    const invite = (row.leagues as { invite_code?: string } | null)?.invite_code;
    if (invite && !isOpenPoolInviteCode(invite)) {
      return true;
    }
  }

  return false;
}