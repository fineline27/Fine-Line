import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  /** Primary line under the wordmark. */
  headline?: string;
  /** Optional supporting copy (string or rich text). */
  subline?: ReactNode;
};

export function FineLineLandingSubline() {
  return (
    <Text style={styles.sublineBlock}>
      <Text style={styles.sublinePop}>Every win total. </Text>
      <Text style={styles.sublineAccent}>O/U all year.</Text>
      {'\n'}
      <Text style={styles.sublinePop}>Compete against your friends or go for </Text>
      <Text style={styles.sublineGlory}>ultimate glory.</Text>
    </Text>
  );
}

export function FineLineBrandMark({ headline, subline }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.glowB} />
      <View style={styles.brandHeader}>
        <View style={styles.brandTextCol}>
          <Text style={styles.eyebrow}>Season-long sports picks</Text>
          <Text style={styles.brandFine}>Fine</Text>
          <Text style={styles.brandLine}>Line</Text>
        </View>
        <View style={styles.ouCircleOuter}>
          <View style={styles.ouCircle}>
            <Text style={styles.ouCircleText}>O/U</Text>
          </View>
        </View>
      </View>
      {headline ? <Text style={styles.headline}>{headline}</Text> : null}
      {subline ? (
        typeof subline === 'string' ? (
          <Text style={styles.sublinePlain}>{subline}</Text>
        ) : (
          subline
        )
      ) : null}
    </View>
  );
}

const brandSize = Platform.select({ web: 96, default: 72 }) ?? 72;

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    marginBottom: 8,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandTextCol: {
    flex: 1,
    minWidth: 0,
  },
  ouCircleOuter: {
    paddingTop: 28,
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
  },
  ouCircle: {
    width: Platform.select({ web: 108, default: 88 }) ?? 88,
    height: Platform.select({ web: 108, default: 88 }) ?? 88,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ouCircleText: {
    color: colors.textPrimary,
    fontSize: Platform.select({ web: 26, default: 22 }) ?? 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  glowB: {
    position: 'absolute',
    top: 80,
    left: -60,
    width: 160,
    height: 160,
    borderRadius: 999,
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  brandFine: {
    color: colors.textPrimary,
    fontSize: brandSize,
    fontWeight: '900',
    letterSpacing: -3,
    lineHeight: brandSize * 0.92,
  },
  brandLine: {
    color: colors.textPrimary,
    fontSize: brandSize,
    fontWeight: '900',
    letterSpacing: -3,
    lineHeight: brandSize * 0.92,
  },
  headline: {
    color: colors.textPrimary,
    fontSize: Platform.select({ web: 18, default: 17 }) ?? 17,
    lineHeight: Platform.select({ web: 26, default: 24 }) ?? 24,
    fontWeight: '700',
    marginTop: 14,
    maxWidth: 440,
  },
  sublinePlain: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    maxWidth: 440,
  },
  sublineBlock: {
    marginTop: 12,
    maxWidth: 440,
    fontSize: Platform.select({ web: 20, default: 18 }) ?? 18,
    lineHeight: Platform.select({ web: 28, default: 26 }) ?? 26,
    letterSpacing: -0.2,
  },
  sublinePop: {
    color: colors.textPrimary,
    fontWeight: '800',
  },
  sublineAccent: {
    color: colors.accent,
    fontWeight: '900',
    fontSize: Platform.select({ web: 22, default: 20 }) ?? 20,
    letterSpacing: 0.5,
    ...Platform.select({
      web: {
        textShadowColor: 'rgba(59, 130, 246, 0.55)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 12,
      },
      default: {},
    }),
  },
  sublineGlory: {
    color: colors.statusOnTrack,
    fontWeight: '900',
    fontSize: Platform.select({ web: 22, default: 20 }) ?? 20,
    letterSpacing: -0.3,
    ...Platform.select({
      web: {
        textShadowColor: 'rgba(34, 197, 94, 0.45)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
      },
      default: {},
    }),
  },
});