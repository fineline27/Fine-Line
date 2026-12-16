import { Redirect } from 'expo-router';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AppTopMenuActive } from './AppTopMenu';
import { AflLineGuidePanel } from './AflLineGuidePanel';
import { BonusPickCard } from './BonusPickCard';
import { CollapsiblePanel } from './CollapsiblePanel';
import { LeagueHeader } from './LeagueHeader';
import { OverallFormatsGuide } from './OverallFormatsGuide';
import { PicksGuestAuthStrip } from './PicksGuestAuthStrip';
import { TeamCard } from './TeamCard';
import { useAuth } from '../contexts/AuthContext';
import { useLeague } from '../contexts/LeagueContext';
import { useSport } from '../contexts/SportContext';
import { useBonusPicks } from '../hooks/useBonusPicks';
import { useLeagueMembership } from '../hooks/useLeagueMembership';
import { useLeagueRank } from '../hooks/useLeagueRank';
import { useOverallConfidenceRank } from '../hooks/useOverallConfidenceRank';
import { useOverallRank } from '../hooks/useOverallRank';
import { usePredictions } from '../hooks/usePredictions';
import { useSeasonLock } from '../hooks/useSeasonLock';
import { firstGameStartedMessage } from '../lib/seasonLock';
import { TEAMS_RLS_SQL, useTeams } from '../hooks/useTeams';
import { isOpenPoolInviteCode } from '../lib/openPool';
import { bonusSetupSqlHint } from '../lib/bonusSchema';
import { teamsBelongToSport, teamsForSport } from '../lib/teamsForSport';
import type { BonusQuestion } from '../types/bonus';
import type { Team } from '../types/team';
import { colors } from '../theme/colors';

type PicksListRow =
  | { key: string; type: 'team'; team: Team }
  | { key: string; type: 'bonus-label' }
  | { key: string; type: 'bonus-loading' }
  | { key: string; type: 'bonus'; question: BonusQuestion };

type Props = {
  menuActive: AppTopMenuActive;
  selectionEnabled: boolean;
  /** When true, signed-in users without a sport are sent to Home to choose one. */
  requireSport?: boolean;
  /** Sport preview from landing — fixed sport, no switcher chips. */
  hideSportSwitcher?: boolean;
};

export function PicksSelectionView({
  menuActive,
  selectionEnabled,
  requireSport = false,
  hideSportSwitcher = false,
}: Props) {
  const { session, isLoading: authLoading } = useAuth();
  const { sport, isLoading: sportLoading } = useSport();
  const { activeLeague, isLoading: leagueLoading, poolError, refreshLeagues } = useLeague();
  const { teams, loading, error, refresh } = useTeams();
  const displayTeams = useMemo(() => teamsForSport(teams, sport), [teams, sport]);
  const teamsStale = Boolean(sport && teams.length > 0 && !teamsBelongToSport(teams, sport));
  const { locked: seasonLocked, countdownLabel, lockAtLabel, sportId: lockSportId } =
    useSeasonLock();
  const {
    picks,
    confidence,
    lockedOuLines,
    togglePick,
    setTeamConfidence,
    isLineChangeOfferVisible,
    dismissLineChangeOffer,
    reopenLineChangeOffer,
    loading: picksLoading,
    savingTeamId,
    error: picksError,
    refresh: refreshPicks,
  } = usePredictions(seasonLocked, displayTeams);
  const teamIds = useMemo(() => new Set(displayTeams.map((t) => t.id)), [displayTeams]);
  const pickCount = useMemo(
    () => Object.keys(picks).filter((teamId) => teamIds.has(teamId)).length,
    [picks, teamIds],
  );
  const requiredPicks = displayTeams.length;
  const {
    picksSubmitted,
    submitting,
    submitPicks,
    error: membershipError,
    refresh: refreshMembership,
  } = useLeagueMembership(pickCount, requiredPicks);
  const {
    questions: bonusQuestions,
    answers: bonusAnswers,
    loading: bonusLoading,
    savingQuestionId: bonusSavingId,
    error: bonusError,
    setupRequired: bonusSetupRequired,
    allAnswered: bonusAllAnswered,
    refresh: refreshBonus,
    setAnswer: setBonusAnswer,
  } = useBonusPicks(seasonLocked);
  const overallRank = useOverallRank(displayTeams);
  const overallConfidenceRank = useOverallConfidenceRank(displayTeams);
  const leagueRank = useLeagueRank(displayTeams, picksSubmitted);
  const myScore = leagueRank.myScore;
  const clinched = leagueRank.clinched;
  const canSubmit =
    selectionEnabled &&
    !seasonLocked &&
    !picksSubmitted &&
    requiredPicks > 0 &&
    pickCount >= requiredPicks &&
    bonusAllAnswered;
  const lockedOffBoardCount = selectionEnabled
    ? displayTeams.filter((t) => isLineChangeOfferVisible(t.id)).length
    : 0;
  const showListLoader = selectionEnabled
    ? loading || picksLoading || leagueLoading || teamsStale
    : loading || teamsStale || sportLoading;
  const pickRows = useMemo((): PicksListRow[] => {
    const rows: PicksListRow[] = displayTeams.map((team) => ({
      key: team.id,
      type: 'team',
      team,
    }));
    if (!selectionEnabled) {
      return rows;
    }
    if (bonusLoading && displayTeams.length > 0) {
      rows.push({ key: 'bonus-loading', type: 'bonus-loading' });
      return rows;
    }
    if (bonusQuestions.length > 0) {
      rows.push({ key: 'bonus-label', type: 'bonus-label' });
      for (const question of bonusQuestions) {
        rows.push({ key: question.id, type: 'bonus', question });
      }
    }
    return rows;
  }, [displayTeams, bonusQuestions, bonusLoading, selectionEnabled]);

  if (requireSport && !authLoading && !sportLoading && session && !sport) {
    return <Redirect href="/home" />;
  }

  async function onRefresh() {
    if (selectionEnabled) {
      await Promise.all([
        refresh(),
        refreshPicks(),
        refreshMembership(),
        refreshBonus(),
        refreshLeagues(),
      ]);
      return;
    }
    await refresh();
  }

  async function onSubmitPicks() {
    try {
      await submitPicks();
      await refreshPicks();
      await refreshMembership();
    } catch {
      // error surfaced via membershipError / submit hook
    }
  }

  const leagueRankDisplay = picksSubmitted
    ? leagueRank
    : { ...leagueRank, rank: null as number | null };

  const listBody = showListLoader ? (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={styles.loadingText}>Loading teams…</Text>
    </View>
  ) : error ? (
    <View style={styles.centered}>
      <Text style={styles.errorTitle}>Could not load standings</Text>
      <Text style={styles.errorBody}>{error}</Text>
      {error.toLowerCase().includes('row level security') ||
      error.toLowerCase().includes('permission denied') ? (
        <View style={styles.sqlBox}>
          <Text style={styles.sqlLabel}>Supabase SQL Editor</Text>
          <Text style={styles.sqlText} selectable>
            {TEAMS_RLS_SQL}
          </Text>
        </View>
      ) : null}
      <Pressable style={styles.retryButton} onPress={() => void onRefresh()}>
        <Text style={styles.retryText}>Try again</Text>
      </Pressable>
    </View>
  ) : displayTeams.length === 0 ? (
    <View style={styles.centered}>
      <Text style={styles.emptyTitle}>No teams yet</Text>
      <Text style={styles.emptyBody}>
        Add rows to the Supabase `teams` table to populate the league.
      </Text>
    </View>
  ) : (
    <FlatList<PicksListRow>
      style={styles.list}
      data={pickRows}
      keyExtractor={(item) => item.key}
      contentContainerStyle={styles.listContent}
      initialNumToRender={30}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={selectionEnabled ? loading || picksLoading : loading}
          onRefresh={() => void onRefresh()}
          tintColor={colors.accent}
        />
      }
      renderItem={({ item }) => {
        if (item.type === 'team') {
          const team = item.team;
          return (
            <TeamCard
              team={team}
              pick={picks[team.id]}
              confidence={confidence[team.id] ?? 1}
              lockedOuLine={lockedOuLines[team.id]}
              saving={savingTeamId === team.id}
              picksLocked={seasonLocked}
              selectionDisabled={!selectionEnabled}
              onPickChange={(teamId, side, options) => togglePick(teamId, side, options)}
              onConfidenceChange={(teamId, pts) => {
                if (selectionEnabled) {
                  void setTeamConfidence(teamId, pts);
                }
              }}
              lineChangeOfferVisible={isLineChangeOfferVisible(team.id)}
              onDismissLineChangeOffer={() => void dismissLineChangeOffer(team.id)}
              onReopenLineChangeOffer={() => void reopenLineChangeOffer(team.id)}
            />
          );
        }
        if (item.type === 'bonus-label') {
          return <Text style={styles.bonusSectionLabel}>Bonus tiebreakers</Text>;
        }
        if (item.type === 'bonus-loading') {
          return (
            <View style={styles.bonusLoading}>
              <ActivityIndicator color={colors.accent} />
            </View>
          );
        }
        return (
          <BonusPickCard
            sport={lockSportId}
            question={item.question}
            answer={bonusAnswers[item.question.id] ?? ''}
            teams={displayTeams}
            locked={seasonLocked}
            saving={bonusSavingId === item.question.id}
            onChangeAnswer={(value) => void setBonusAnswer(item.question.id, value)}
          />
        );
      }}
      ListHeaderComponent={
        <>
          {!selectionEnabled && sport ? <PicksGuestAuthStrip sport={sport} /> : null}
          <OverallFormatsGuide
            compact
            defaultExpanded={!selectionEnabled}
            sport={sport}
            teamCount={requiredPicks}
          />
          {sport === 'AFL' && !seasonLocked ? (
            <AflLineGuidePanel lockAtLabel={lockAtLabel} countdownLabel={countdownLabel} />
          ) : (
            <CollapsiblePanel
              title={seasonLocked ? 'Picks locked for the season' : countdownLabel}
              hintCollapsed="Tap for how pick locking works"
              hintExpanded="Tap to hide"
              defaultExpanded={false}
              wrapStyle={styles.seasonLockBanner}
              toggleStyle={styles.seasonLockToggle}
            >
              <Text style={styles.seasonLockBody}>
                {seasonLocked
                  ? firstGameStartedMessage(lockSportId)
                  : selectionEnabled
                    ? `One pick card for all your ${sport ?? 'NBA'} leagues. Each pick locks the O/U line at save time — if the line moves later, you keep your locked number until you change the pick (and accept the new line). Classic and Stakes share picks; set a 1–3 stake per team for Stakes. Edit until the first game (${lockAtLabel}).`
                    : `See each team's O/U line. Sign up to pick OVER or UNDER.`}
              </Text>
            </CollapsiblePanel>
          )}
          {selectionEnabled && !seasonLocked && lockedOffBoardCount > 0 ? (
            <CollapsiblePanel
              title={`${lockedOffBoardCount} pick${lockedOffBoardCount === 1 ? '' : 's'} with a locked line off the board`}
              hintCollapsed="Tap for what the LOCK badge means"
              hintExpanded="Tap to hide"
              defaultExpanded={false}
              wrapStyle={styles.offBoardLockBanner}
              toggleStyle={styles.offBoardLockToggle}
            >
              <Text style={styles.offBoardLockBody}>
                Those cards show a LOCK badge — you&apos;re graded at your locked line, not the
                current line. League and overall views show the same when you expand picks.
              </Text>
            </CollapsiblePanel>
          ) : null}
        </>
      }
      ListFooterComponent={
        <>
          {selectionEnabled &&
          !bonusLoading &&
          (bonusSetupRequired || bonusQuestions.length === 0) ? (
            <View style={styles.bonusMissing}>
              <Text style={styles.bonusMissingText}>
                {bonusSetupRequired
                  ? bonusError ??
                    `${bonusSetupSqlHint(sport)} You can still pick O/U before bonuses are complete where the app allows it.`
                  : sport === 'AFL'
                    ? 'Bonus questions are missing for this AFL league. Run supabase/17c-afl-open-pool.sql in the SQL Editor, then refresh.'
                    : 'Bonus questions are missing for this league. Run supabase/06-mandatory-bonus-questions.sql in the SQL Editor, then refresh.'}
              </Text>
            </View>
          ) : null}
          {selectionEnabled ? (
            <View style={styles.afterTeamsBlock}>
              {seasonLocked ? (
                <View style={styles.lockedBanner}>
                  <Text style={styles.lockedText}>
                    Season locked · view the League tab for standings
                  </Text>
                </View>
              ) : !picksSubmitted ? (
                <View style={styles.submitBanner}>
                  <Text style={styles.submitTitle}>Finish your card</Text>
                  <Text style={styles.submitBody}>
                    Pick OVER or UNDER on every team ({pickCount}/{requiredPicks})
                    {bonusSetupRequired
                      ? ', then submit to open the league board (bonus tiebreakers unlock after Supabase setup).'
                      : ', answer the bonus tiebreakers above, then submit to open the league board.'}
                  </Text>
                  <Pressable
                    style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
                    disabled={!canSubmit || submitting}
                    onPress={() => void onSubmitPicks()}
                  >
                    {submitting ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text
                        style={[
                          styles.submitButtonText,
                          canSubmit && styles.submitButtonTextActive,
                        ]}
                      >
                        {canSubmit
                          ? 'Submit picks'
                          : pickCount < requiredPicks
                            ? `${requiredPicks - pickCount} picks left`
                            : !bonusAllAnswered
                              ? 'Answer bonus tiebreakers'
                              : 'Submit picks'}
                      </Text>
                    )}
                  </Pressable>
                </View>
              ) : (
                <View style={styles.lockedBanner}>
                  <Text style={styles.lockedText}>
                    Submitted · you can still edit until the first game ({countdownLabel})
                  </Text>
                </View>
              )}
            </View>
          ) : null}
          {displayTeams.length > 0 ? (
            <Text style={styles.footerHint}>
              End of list · {displayTeams.length} teams · pull to refresh season records & scores
            </Text>
          ) : null}
        </>
      }
    />
  );

  const mainContent =
    selectionEnabled && poolError ? (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Overall pool setup</Text>
        <Text style={styles.errorBody}>{poolError}</Text>
        <Pressable style={styles.retryButton} onPress={() => void refreshLeagues()}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    ) : selectionEnabled && !activeLeague && !leagueLoading ? (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Joining overall pool…</Text>
        <Text style={styles.errorBody}>
          In Supabase SQL Editor, run supabase/RUN-THIS-league-and-pool-fix.sql once, then tap Try
          again.
        </Text>
        <Pressable style={styles.retryButton} onPress={() => void refreshLeagues()}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    ) : (
      listBody
    );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <LeagueHeader
        leagueName={activeLeague?.name ?? null}
        sport={sport}
        overall={{
          rank: overallRank.rank,
          totalPlayers: overallRank.totalPlayers,
          loading: overallRank.loading,
        }}
        overallStakes={{
          rank: overallConfidenceRank.rank,
          totalPlayers: overallConfidenceRank.totalPlayers,
          loading: overallConfidenceRank.loading,
        }}
        overallStakesScore={overallConfidenceRank.myScore}
        overallClassicScore={overallRank.myScore}
        league={{
          rank: leagueRankDisplay.rank,
          totalPlayers: leagueRank.totalPlayers,
          loading: leagueRank.loading,
        }}
        myScore={myScore}
        clinched={clinched}
        pickCount={pickCount}
        teamCount={displayTeams.length}
        picksSubmitted={picksSubmitted}
        bonusScore={leagueRank.bonusScore}
        overallBonusScore={overallRank.bonusScore}
        awardPoints={leagueRank.awardPoints}
        pickOverCount={leagueRank.overCount}
        pickUnderCount={leagueRank.underCount}
        isOpenPool={isOpenPoolInviteCode(activeLeague?.invite_code)}
        menuActive={menuActive}
        guestPreview={!selectionEnabled}
        navigateSportToPicks={selectionEnabled && menuActive === 'picks'}
        hideSportSwitcher={hideSportSwitcher}
      />

      {selectionEnabled && picksError ? <Text style={styles.pickError}>{picksError}</Text> : null}
      {selectionEnabled && bonusError && !bonusSetupRequired ? (
        <Text style={styles.pickError}>{bonusError}</Text>
      ) : null}
      {selectionEnabled && membershipError ? (
        <Text style={styles.pickError}>{membershipError}</Text>
      ) : null}

      {mainContent}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  pickError: {
    color: colors.statusNeedsWork,
    paddingHorizontal: 20,
    paddingBottom: 8,
    fontSize: 13,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
  },
  bonusSectionLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
    marginBottom: 8,
  },
  bonusLoading: {
    paddingVertical: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  afterTeamsBlock: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bonusMissing: {
    backgroundColor: colors.statusNeedsWorkBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.statusNeedsWork,
    padding: 12,
    marginBottom: 12,
  },
  bonusMissingText: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  offBoardLockBanner: {
    backgroundColor: colors.lineUpdateBg,
    borderColor: colors.lineUpdateBorder,
  },
  offBoardLockToggle: {
    paddingVertical: 0,
  },
  offBoardLockBody: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  seasonLockBanner: {
    backgroundColor: colors.surface,
    borderColor: colors.accent,
  },
  seasonLockToggle: {
    paddingVertical: 0,
  },
  seasonLockBody: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  submitBanner: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
  },
  submitTitle: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 16,
  },
  submitBody: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 6,
    lineHeight: 18,
  },
  submitButton: {
    marginTop: 12,
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  submitButtonText: {
    color: colors.textSecondary,
    fontWeight: '800',
    fontSize: 15,
  },
  submitButtonTextActive: {
    color: '#fff',
  },
  lockedBanner: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  lockedText: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  loadingText: {
    marginTop: 12,
    color: colors.textSecondary,
    fontSize: 15,
  },
  errorTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorBody: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  sqlBox: {
    marginTop: 16,
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  sqlLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sqlText: {
    color: colors.textPrimary,
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: colors.accent,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyBody: {
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  footerHint: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 20,
  },
});