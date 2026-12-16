import { Platform, StyleSheet, Text, View } from 'react-native';

import { StakesLabel } from './StakesLabel';
import { formatColors } from '../content/overallFormats';
import { colors } from '../theme/colors';

/** Home landing — quick Classic vs Stakes cue (matches picks header vibe). */
export function LandingFormatsStrip() {
  return (
    <View style={styles.wrap}>
      <View style={styles.classicPill}>
        <Text style={styles.classicTitle}>Classic</Text>
        <Text style={styles.classicDetail}>1 pt per right pick</Text>
      </View>
      <View style={styles.stakesPill}>
        <StakesLabel flame style={styles.stakesTitle} />
        <Text style={styles.stakesDetail}>Higher risk & reward</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    marginBottom: 4,
  },
  classicPill: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: formatColors.classic,
    backgroundColor: formatColors.classicBg,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  stakesPill: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: formatColors.stakesBorder,
    backgroundColor: formatColors.stakesBg,
    paddingVertical: 10,
    paddingHorizontal: 12,
    ...Platform.select({
      web: {
        boxShadow: '0 0 12px rgba(249, 115, 22, 0.22)',
      },
      default: {
        shadowColor: '#f97316',
        shadowOpacity: 0.28,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 0 },
      },
    }),
  },
  classicTitle: {
    color: formatColors.classic,
    fontSize: 13,
    fontWeight: '800',
  },
  classicDetail: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  stakesTitle: {
    fontSize: 13,
  },
  stakesDetail: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
});