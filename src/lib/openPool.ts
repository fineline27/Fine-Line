import type { SportId } from '../contexts/SportContext';
import { getErrorMessage } from './errors';
import { isMissingRpcError, LEAGUE_POOL_FIX_HINT } from './leagueFixHint';
import { joinLeagueByCodeForSport } from './leagues';
import { getSupabaseClient } from './supabase';

/** Fixed invite codes for shared overall pools. */
export const OPEN_POOL_INVITE: Record<SportId, string> = {
  NBA: 'OPENNBA',
  NFL: 'OPENNFL',
  AFL: 'OPENAFL',
};

export function isOpenPoolInviteCode(code: string | undefined | null): boolean {
  if (!code) {
    return false;
  }
  const upper = code.trim().toUpperCase();
  return (
    upper === OPEN_POOL_INVITE.NBA ||
    upper === OPEN_POOL_INVITE.NFL ||
    upper === OPEN_POOL_INVITE.AFL
  );
}

const JOIN_OPEN_POOL_RPC: Partial<Record<SportId, string>> = {
  NBA: 'join_open_nba_pool',
  AFL: 'join_open_afl_pool',
};

/** Sports with a shared overall pool new and returning players should be enrolled in. */
const OPEN_POOL_SPORTS: SportId[] = ['NBA', 'AFL'];

/**
 * Join every open overall pool for this account (NBA + AFL).
 * Returning NBA-only players get OPENAFL membership when they switch sport or open My picks.
 */
export async function ensureAllOpenPoolMemberships(): Promise<void> {
  const outcomes = await Promise.allSettled(OPEN_POOL_SPORTS.map((s) => ensureOpenPoolMembership(s)));
  const failed = outcomes.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
  if (failed.length === outcomes.length) {
    throw failed[0].reason;
  }
}

/** Join the sport-wide overall pool so picks and overall rank work without creating a league. */
export async function ensureOpenPoolMembership(sport: SportId): Promise<void> {
  const rpcName = JOIN_OPEN_POOL_RPC[sport];
  if (!rpcName) {
    return;
  }

  const supabase = getSupabaseClient();
  const inviteCode = OPEN_POOL_INVITE[sport];

  const { error: rpcError } = await supabase.rpc(rpcName);
  if (!rpcError) {
    return;
  }

  const rpcMessage = getErrorMessage(rpcError, 'Could not join overall pool');
  if (!isMissingRpcError(rpcMessage)) {
    throw new Error(`${rpcMessage} ${LEAGUE_POOL_FIX_HINT}`);
  }

  try {
    await joinLeagueByCodeForSport(inviteCode, sport);
  } catch (err) {
    const message = getErrorMessage(err, 'Could not join overall pool');
    if (message.includes('No league found')) {
      throw new Error(
        `Overall pool is not set up yet. Run supabase/17a–17c (see AFL-SETUP.md) for AFL. ${LEAGUE_POOL_FIX_HINT}`,
      );
    }
    if (message.includes('duplicate') || message.includes('23505')) {
      return;
    }
    throw new Error(`${message} ${LEAGUE_POOL_FIX_HINT}`);
  }
}
