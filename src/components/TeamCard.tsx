import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatOuLine } from '../lib/formatOuLine';
import { effectiveLockedOuLine, marketLineDiffersFromPickLock } from '../lib/ouLine';
import { evaluatePick } from '../lib/pickScoring';
import { useSport } from '../contexts/SportContext';
import type { SportId } from '../contexts/SportContext';
import { getTeamStatus, shouldShowPickTracking } from '../lib/teamStatus';
import type { PickSide, Team } from '../types/team';
import { colors } from '../theme/colors';
import type { ConfidencePoints } from '../types/confidence';
import type { TogglePickResult } from '../hooks/usePredictions';
import { ConfidenceSelector } from './ConfidenceSelector';
import { PickLineChangeModal } from './PickLineChangeModal';
import { PickStatusBadge } from './PickStatusBadge';
import { PickToggle } from './PickToggle';
import { StatusBadge } from './StatusBadge';
import { TeamColorBadge } from './TeamColorBadge';
import { TeamRecordStrip } from './TeamRecordStrip';

type Props = {
  team: Team;
  pick?: PickSide;
  confidence?: ConfidencePoints;
  lockedOuLine?: number;
  saving?: boolean;
  picksLocked?: boolean;
  onPickChange: (
    teamId: string,
    side: PickSide,
    options?: { acceptNewLine?: boolean; retainLockedLine?: boolean },
  ) => Promise<TogglePickResult> | TogglePickResult;
  onConfidenceChange?: (teamId: string, points: ConfidencePoints) => void;
  lineChangeOfferVisible?: boolean;
  onDismissLineChangeOffer?: () => void;
  onReopenLineChangeOffer?: () => void;
  /** Sign-in gate on Home: show cards but block saving picks. */
  selectionDisabled?: boolean;
};

export function TeamCard({
  team,
  pick,
  confidence = 1,
  lockedOuLine,
  saving,
  picksLocked,
  onPickChange,
  onConfidenceChange,
  lineChangeOfferVisible = false,
  onDismissLineChangeOffer,
  onReopenLineChangeOffer,
  selectionDisabled = false,
}: Props) {
  const interactionBlocked = picksLocked || selectionDisabled;
  const [lineOptionsExpanded, setLineOptionsExpanded] = useState(false);
  const [lineChangePrompt, setLineChangePrompt] = useState<{
    side: PickSide;
    lockedLine: number;
    marketLine: number;
  } | null>(null);

  const { sport } = useSport();
  const sportId = (sport ?? 'NBA') as SportId;
  const trackingActive = shouldShowPickTracking(team, sportId);
  const status = trackingActive ? getTeamStatus(team) : null;
  const pickEval = pick ? evaluatePick(team, pick, lockedOuLine) : null;
  const lineMoved = pick != null && marketLineDiffersFromPickLock(lockedOuLine, team, true);
  const gradedLine = pick != null ? effectiveLockedOuLine(lockedOuLine, team) : team.ou_line;
  const boardLine = team.ou_line;
  const showLineChangeOffer = lineMoved && (lineChangeOfferVisible || lineOptionsExpanded);
  const stakeLabel =
    confidence === 1 ? '1 pt stake' : `${confidence} pt stake`;

  if (picksLocked) {
    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <TeamColorBadge abbreviation={team.abbreviation} primaryColor={team.primary_color} />
          <View style={styles.nameBlock}>
            <Text style={styles.name}>{team.name}</Text>
          </View>
        </View>

        <TeamRecordStrip team={team} />

        <View style={styles.seasonBoardLine}>
          <Text style={styles.seasonBoardLineLabel}>Season O/U</Text>
          <Text style={styles.seasonBoardLineValue}>{formatOuLine(team.ou_line)}</Text>
        </View>

        {pick ? (
          <View style={styles.seasonLockedPanel}>
            <Text style={styles.seasonLockedLineLabel}>Locked line</Text>
            <Text style={styles.seasonLockedLineValue}>{formatOuLine(gradedLine)}</Text>
            <View style={styles.seasonLockedMetaRow}>
              <Text
                style={[
                  styles.seasonLockedSide,
                  trackingActive
                    ? pick === 'over'
                      ? styles.seasonLockedOver
                      : styles.seasonLockedUnder
                    : styles.seasonLockedNeutral,
                ]}
              >
                {pick === 'over' ? 'OVER' : 'UNDER'}
              </Text>
              <Text style={styles.seasonLockedStake}>{stakeLabel}</Text>
            </View>
            {pickEval && trackingActive ? (
              <View style={styles.seasonLockedStatusRow}>
                <PickStatusBadge evaluation={pickEval} style={styles.seasonLockedStatusBadge} />
              </View>
            ) : null}
          </View>
        ) : (
          <Text style={styles.seasonLockedMissing}>No pick saved for this team</Text>
        )}
      </View>
    );
  }

  async function requestPick(side: PickSide) {
    if (interactionBlocked) {
      return;
    }

    const result = await onPickChange(team.id, side);
    if (result.needsLineAcceptance) {
      setLineChangePrompt({
        side: result.side,
        lockedLine: result.lockedLine,
        marketLine: result.marketLine,
      });
    }
  }

  return (
    <View style={styles.card}>
      <PickLineChangeModal
        visible={lineChangePrompt != null}
        teamName={team.name}
        lockedLine={lineChangePrompt?.lockedLine ?? lockedOuLine ?? team.ou_line}
        marketLine={lineChangePrompt?.marketLine ?? team.ou_line}
        targetSide={lineChangePrompt?.side ?? 'over'}
        onKeepPick={() => setLineChangePrompt(null)}
        onChangeKeepLock={() => {
          const side = lineChangePrompt!.side;
          setLineChangePrompt(null);
          void onPickChange(team.id, side, { retainLockedLine: true });
        }}
        onChangeAcceptNewLine={() => {
          const side = lineChangePrompt!.side;
          setLineChangePrompt(null);
          void onPickChange(team.id, side, { acceptNewLine: true });
        }}
        onIgnoreForNow={() => {
          setLineChangePrompt(null);
          setLineOptionsExpanded(false);
          onDismissLineChangeOffer?.();
        }}
      />

      <View style={styles.headerRow}>
        <TeamColorBadge abbreviation={team.abbreviation} primaryColor={team.primary_color} />
        <View style={styles.nameBlock}>
          <Text style={styles.name}>{team.name}</Text>
        </View>
      </View>

      <TeamRecordStrip team={team} />

      <View style={[styles.ouCenter, pick && showLineChangeOffer && styles.ouCenterLocked]}>
        {showLineChangeOffer ? (
          <View style={styles.lockBadgeRow}>
            <Text style={styles.lockBadgeText}>NEW LINE</Text>
          </View>
        ) : null}
        <View style={styles.dualLineRow}>
          <View style={[styles.lineCol, styles.lineColLocked]}>
            <Text style={[styles.lineColLabel, styles.lineColLabelLocked]}>
              Your locked line
            </Text>
            {pick ? (
              <Text style={[styles.lineColValue, styles.lineColValueLocked]}>
                {formatOuLine(gradedLine)}
              </Text>
            ) : (
              <Text style={styles.lineColEmpty}>—</Text>
            )}
            <Text style={styles.lineColHint}>
              {pick ? 'Used for scoring' : 'Pick OVER or UNDER to lock'}
            </Text>
          </View>
          <View style={styles.lineColGap} />
          <View style={[styles.lineCol, styles.lineColCurrent]}>
            <Text style={[styles.lineColLabel, styles.lineColLabelCurrent]}>Current line</Text>
            <Text
              style={[
                styles.lineColValue,
                styles.lineColValueCurrent,
                pick && lineMoved && styles.lineColValueCurrentMoved,
              ]}
            >
              {formatOuLine(boardLine)}
            </Text>
            <Text style={styles.lineColHint}>Live season O/U</Text>
          </View>
        </View>
        {pick ? (
          showLineChangeOffer ? (
            <Text style={styles.ouMoved}>
              Switch sides only after choosing to keep your locked line or accept the current line
            </Text>
          ) : lineMoved ? (
            <Text style={styles.ouDismissedHint}>
              Keeping your {gradedLine.toFixed(1)} lock — current line is {boardLine.toFixed(1)}.
            </Text>
          ) : (
            <Text style={styles.ouLockedHint}>
              Your locked line matches the current line
            </Text>
          )
        ) : null}
      </View>

      {showLineChangeOffer ? (
        <View style={styles.lineOfferActions}>
          <Pressable
            style={styles.acceptLineButton}
            disabled={interactionBlocked || saving}
            onPress={() => {
              setLineOptionsExpanded(false);
              void onPickChange(team.id, pick!, { acceptNewLine: true });
            }}
          >
            <Text style={styles.acceptLineText}>
              Accept current line ({team.ou_line.toFixed(1)}) — keep {pick?.toUpperCase()}
            </Text>
          </Pressable>
          <Pressable
            style={styles.ignoreLineButton}
            disabled={interactionBlocked || saving}
            onPress={() => {
              setLineOptionsExpanded(false);
              onDismissLineChangeOffer?.();
            }}
          >
            <Text style={styles.ignoreLineText}>Keep my lock — ignore for now</Text>
          </Pressable>
        </View>
      ) : lineMoved ? (
        <Pressable
          style={styles.reopenLineButton}
          disabled={interactionBlocked || saving}
          onPress={() => {
            setLineOptionsExpanded(true);
            void onReopenLineChangeOffer?.();
          }}
        >
          <Text style={styles.reopenLineText}>Line update options</Text>
        </Pressable>
      ) : null}

      {trackingActive && (status || pickEval) ? (
        <View style={styles.badgeRow}>
          {status ? <StatusBadge status={status} /> : null}
          {pickEval ? <PickStatusBadge evaluation={pickEval} /> : null}
        </View>
      ) : null}

      <PickToggle
        selected={pick}
        disabled={interactionBlocked}
        onSelect={(side) => void requestPick(side)}
      />
      {onConfidenceChange && (pick || selectionDisabled) ? (
        <ConfidenceSelector
          value={confidence}
          disabled={interactionBlocked || saving}
          onChange={(pts) => onConfidenceChange(team.id, pts)}
        />
      ) : null}
      {saving ? <Text style={styles.saving}>Saving…</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nameBlock: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  ouCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 8,
    borderRadius: 14,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ouCenterLocked: {
    backgroundColor: colors.lineUpdateBg,
    borderColor: colors.lineUpdateBorder,
  },
  lockBadgeRow: {
    backgroundColor: colors.lineUpdateBg,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.lineUpdateBorder,
    marginBottom: 10,
  },
  lockBadgeText: {
    color: colors.lineUpdateStrong,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  dualLineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
  },
  lineCol: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  lineColLocked: {
    backgroundColor: 'rgba(59, 130, 246, 0.14)',
    borderColor: 'rgba(96, 165, 250, 0.45)',
  },
  lineColCurrent: {
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
    borderColor: 'rgba(148, 163, 184, 0.35)',
  },
  lineColGap: {
    width: 10,
  },
  lineColLabel: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  lineColLabelLocked: {
    color: '#93c5fd',
  },
  lineColLabelCurrent: {
    color: '#cbd5e1',
  },
  lineColValue: {
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 48,
    marginTop: 6,
  },
  lineColValueLocked: {
    color: '#60a5fa',
  },
  lineColValueCurrent: {
    color: '#f1f5f9',
  },
  lineColValueCurrentMoved: {
    color: colors.lineUpdate,
  },
  lineColEmpty: {
    color: colors.textMuted,
    fontSize: 44,
    fontWeight: '300',
    lineHeight: 48,
    marginTop: 6,
  },
  lineColHint: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  ouValue: {
    color: colors.textPrimary,
    fontSize: 56,
    fontWeight: '800',
    letterSpacing: -1.5,
    lineHeight: 60,
  },
  ouLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 6,
    textTransform: 'uppercase',
  },
  ouLockedHint: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: 8,
  },
  ouMoved: {
    color: colors.lineUpdate,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: 4,
    fontWeight: '600',
  },
  ouDismissedHint: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: 8,
  },
  lineOfferActions: {
    gap: 8,
    marginBottom: 10,
  },
  acceptLineButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.lineUpdateBg,
    borderWidth: 1,
    borderColor: colors.lineUpdateBorder,
  },
  acceptLineText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  ignoreLineButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ignoreLineText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  reopenLineButton: {
    marginBottom: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  reopenLineText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
    justifyContent: 'center',
  },
  saving: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
  },
  seasonBoardLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  seasonBoardLineLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  seasonBoardLineValue: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  seasonLockedPanel: {
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  seasonLockedLineLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  seasonLockedLineValue: {
    color: '#60a5fa',
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 52,
    marginTop: 4,
  },
  seasonLockedMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 10,
  },
  seasonLockedSide: {
    fontWeight: '900',
    fontSize: 15,
    letterSpacing: 0.6,
  },
  seasonLockedOver: {
    color: '#4ade80',
  },
  seasonLockedUnder: {
    color: '#f87171',
  },
  seasonLockedNeutral: {
    color: colors.textPrimary,
  },
  seasonLockedStake: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  seasonLockedStatusRow: {
    marginTop: 12,
    alignItems: 'center',
  },
  seasonLockedStatusBadge: {
    marginTop: 0,
    alignSelf: 'center',
  },
  seasonLockedMissing: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    paddingVertical: 12,
  },
});
