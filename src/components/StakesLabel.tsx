import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { formatColors } from '../content/overallFormats';

export const STAKES_FLAME = '🔥';

type Props = {
  style?: StyleProp<TextStyle>;
  flame?: boolean;
  uppercase?: boolean;
};

/** Shared “Stakes” wordmark with optional flame (not used on 1–2–3 pick buttons). */
export function StakesLabel({ style, flame = true, uppercase = false }: Props) {
  return (
    <Text style={[styles.base, uppercase && styles.upper, style]}>
      {flame ? `${STAKES_FLAME} ` : ''}
      {uppercase ? 'STAKES' : 'Stakes'}
    </Text>
  );
}

export function StakesFlameIcon({ size = 22 }: { size?: number }) {
  return (
    <Text style={[styles.flameOnly, { fontSize: size }]} accessibilityLabel="Stakes">
      {STAKES_FLAME}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: formatColors.stakes,
    fontWeight: '800',
  },
  upper: {
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    fontSize: 10,
  },
  flameOnly: {
    lineHeight: 26,
  },
});