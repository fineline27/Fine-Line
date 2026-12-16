import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StakesLabel } from './StakesLabel';
import { formatColors } from '../content/overallFormats';
import type { ConfidencePoints } from '../types/confidence';
import { colors } from '../theme/colors';

type Props = {
  value: ConfidencePoints;
  disabled?: boolean;
  onChange: (points: ConfidencePoints) => void;
};

const OPTIONS: ConfidencePoints[] = [1, 2, 3];

export function ConfidenceSelector({ value, disabled, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <View style={styles.labelBrand}>
          <StakesLabel flame style={styles.label} />
          <Text style={styles.labelSuffix}> · pick size</Text>
        </View>
        <Text style={styles.hint}>
          Right +{value} · wrong −{value}
        </Text>
      </View>
      <View style={styles.row}>
        {OPTIONS.map((pts) => {
          const selected = value === pts;
          return (
            <Pressable
              key={pts}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: !!disabled }}
              disabled={disabled}
              onPress={() => onChange(pts)}
              style={({ pressed }) => [
                styles.segment,
                selected ? styles.segmentActive : styles.segmentInactive,
                disabled && styles.segmentDisabled,
                pressed && !disabled && styles.segmentPressed,
              ]}
            >
              <Text style={[styles.segmentText, selected && styles.segmentTextActive]}>{pts}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 12,
    paddingTop: 12,
    paddingHorizontal: 2,
    borderTopWidth: 1,
    borderTopColor: formatColors.stakesBorder,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  labelBrand: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    letterSpacing: 0.2,
  },
  labelSuffix: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'lowercase',
  },
  hint: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  segmentInactive: {
    backgroundColor: colors.pickInactive,
    borderColor: colors.border,
  },
  segmentActive: {
    backgroundColor: formatColors.stakesBg,
    borderColor: formatColors.stakesBorder,
  },
  segmentPressed: {
    opacity: 0.88,
  },
  segmentDisabled: {
    opacity: 0.45,
  },
  segmentText: {
    color: colors.textSecondary,
    fontWeight: '800',
    fontSize: 17,
  },
  segmentTextActive: {
    color: formatColors.stakesStrong,
  },
});
