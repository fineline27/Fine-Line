import { router } from 'expo-router';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppTopMenu, type AppTopMenuActive } from './AppTopMenu';
import { SportSwitcher } from './SportSwitcher';
import { StakesFlameIcon, StakesLabel } from './StakesLabel';
import { formatColors } from '../content/overallFormats';
import { formatOverUnderSelections } from '../lib/pickSelectionSummary';
import { colors } from '../theme/colors';

type RankBlock = {
  rank: number | null;
  totalPlayers: number;
  loading: boolean;
};

type Props = {
  leagueName: string | null;
  sport: string | null;
  overall: RankBlock;
  overallStakes: RankBlock;
  overallStakesScore?: number;
  overallClassicScore?: number;
  league: RankBlock;
  myScore: number;
  clinched: number;
  pickCount: number;
  teamCount: number;
  picksSubmitted: boolean;
  bonusScore?: number;
  overallBonusScore?: number;
  awardPoints?: boolean;
  pickOverCount?: number;
  pickUnderCount?: number;
  /** True when the active league is the sport-wide open pool, not a private friends league. */
  isOpenPool?: boolean;
  menuActive?: AppTopMenuActive;
  /** Home preview for signed-out users: sport switcher only, no ranks. */
  guestPreview?: boolean;
  navigateSportToPicks?: boolean;
  hideSportSwitcher?: boolean;
};

function formatRank({ rank, totalPlayers, loading }: RankBlock, awardPoints = true): string {
  if (loading) {
    return '…';
  }
  if (!awardPoints || totalPlayers === 0 || rank == null) {
    return '—';
  }
  return `#${rank} of ${totalPlayers}`;
}

export function LeagueHeader({
  leagueName,
  sport,
  overall,
  overallStakes,
  overallStakesScore = 0,
  overallClassicScore = 0,
  league,
  myScore,
  clinched: _clinched,
  pickCount,
  teamCount,
  picksSubmitted,
  bonusScore = 0,
  awardPoints = true,
  pickOverCount = 0,
  pickUnderCount = 0,
  isOpenPool = false,
  menuActive = 'picks',
  guestPreview = false,
  navigateSportToPicks = true,
  hideSportSwitcher = false,
}: Props) {
  const selectionSummary = formatOverUnderSelections(pickOverCount, pickUnderCount);
  const leagueRankText = !picksSubmitted ? 'Locked' : awardPoints ? formatRank(league) : '—';
  const leagueColumnLabel = isOpenPool ? 'Overall pool' : 'Your league';
  const classicMeta = awardPoints
    ? `${overallClassicScore} pts overall`
    : selectionSummary;
  const stakesMeta = awardPoints ? `${overallStakesScore} pts overall` : selectionSummary;
  const leagueMeta = awardPoints
    ? `${myScore} pts · ${leagueName ?? 'League'}`
    : `${selectionSummary} · ${leagueName ?? 'League'}`;

  const statsStrip = guestPreview ? (
    <View style={styles.statsStrip}>
      <View style={styles.statCellClassic}>
        <Text style={styles.statLabelClassic}>Classic</Text>
        <Text style={styles.statRankClassic}>1 pt</Text>
        <Text style={styles.statMeta}>Per correct pick</Text>
      </View>
      <View style={styles.statCellStakes}>
        <StakesLabel uppercase flame style={styles.statLabelStakes} />
        <StakesFlameIcon size={24} />
        <Text style={styles.statMetaStakes}>Higher risk, higher reward</Text>
      </View>
      <View style={styles.statCellLeague}>
        <Text style={styles.statLabelLeague}>Overall</Text>
        <Text style={styles.statRankLeague}>—</Text>
        <Text style={styles.statMeta} numberOfLines={2}>
          Same picks · sign up to play
        </Text>
      </View>
    </View>
  ) : (
    <View style={styles.statsStrip}>
      <Pressable
        style={styles.statCellClassic}
        onPress={() => router.push('/overall-leaderboard?mode=classic')}
      >
        <Text style={styles.statLabelClassic}>Classic</Text>
        {overall.loading ? (
          <ActivityIndicator color={formatColors.classic} size="small" />
        ) : (
          <Text style={styles.statRankClassic}>{formatRank(overall, awardPoints)}</Text>
        )}
        <Text style={styles.statMeta}>{classicMeta}</Text>
      </Pressable>

      <Pressable
        style={styles.statCellStakes}
        onPress={() => router.push('/overall-leaderboard?mode=stakes')}
      >
        <StakesLabel uppercase flame style={styles.statLabelStakes} />
        {overallStakes.loading ? (
          <ActivityIndicator color={formatColors.stakes} size="small" />
        ) : (
          <Text style={styles.statRankStakes}>{formatRank(overallStakes, awardPoints)}</Text>
        )}
        <Text style={styles.statMetaStakes}>{stakesMeta}</Text>
      </Pressable>

      <View style={styles.statCellLeague}>
        <Text style={styles.statLabelLeague}>{leagueColumnLabel}</Text>
        {league.loading ? (
          <ActivityIndicator color={colors.accent} size="small" />
        ) : (
          <Text style={styles.statRankLeague}>{leagueRankText}</Text>
        )}
        <Text style={styles.statMeta} numberOfLines={2}>
          {leagueMeta}
          {' · '}
          {pickCount}/{teamCount || 30}
          {picksSubmitted ? ' ✓' : ''}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <AppTopMenu active={menuActive} />
      <View style={styles.titleRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Fine Line</Text>
          <Text style={styles.tagline}>
            {sport ? `${sport} season O/U` : 'Season O/U standings'}
          </Text>
          {hideSportSwitcher ? null : (
            <SportSwitcher navigateToPicks={navigateSportToPicks} />
          )}

          {guestPreview ? (
            <Text style={styles.guestPreviewHint}>Preview — sign up to save picks</Text>
          ) : null}

          {statsStrip}
        </View>
      </View>
    </View>
  );
}

const statCellBase = {
  flex: 1,
  borderRadius: 10,
  paddingVertical: 8,
  paddingHorizontal: 8,
  minWidth: 0,
  borderWidth: 1,
} as const;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.headerGradientStart,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  tagline: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  guestPreviewHint: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    lineHeight: 17,
  },
  statsStrip: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
  statCellClassic: {
    ...statCellBase,
    backgroundColor: formatColors.classicBg,
    borderColor: formatColors.classic,
  },
  statCellStakes: {
    ...statCellBase,
    backgroundColor: formatColors.stakesBg,
    borderColor: formatColors.stakesBorder,
    ...Platform.select({
      web: {
        boxShadow: '0 0 14px rgba(249, 115, 22, 0.25)',
      },
      default: {
        shadowColor: '#f97316',
        shadowOpacity: 0.35,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 0 },
      },
    }),
  },
  statCellLeague: {
    ...statCellBase,
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  statLabelClassic: {
    color: formatColors.classic,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  statLabelStakes: {
    color: formatColors.stakes,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  statLabelLeague: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  statRankClassic: {
    color: formatColors.classic,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },
  statRankStakes: {
    color: formatColors.stakes,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },
  statRankLeague: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },
  statMeta: {
    color: colors.textMuted,
    fontSize: 9,
    marginTop: 3,
    lineHeight: 12,
  },
  statMetaStakes: {
    color: colors.textMuted,
    fontSize: 9,
    marginTop: 3,
  },
});
