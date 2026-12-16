import { Platform, StyleSheet, Text, View } from 'react-native';

import { FineLineBrandMark } from './FineLineBrandMark';
import { SITE_SEO } from '../lib/siteSeo';
import { colors } from '../theme/colors';

const FEATURES = [
  {
    kicker: 'Pick',
    title: 'Win totals O/U',
    detail: 'AFL & NBA seasons — one pool per sport, same Fine Line rules',
  },
  { kicker: 'Play', title: 'Leagues with mates', detail: 'Submit picks, then see the board' },
  { kicker: 'Win', title: 'Live standings', detail: 'Rank shifts as the season rolls' },
] as const;

export function AuthLandingHero() {
  return (
    <View style={styles.wrap}>
      <FineLineBrandMark />

      <Text
        style={styles.seoIntro}
        accessibilityRole={Platform.OS === 'web' ? 'text' : undefined}
      >
        {SITE_SEO.landingIntro}
      </Text>

      <Text style={styles.headline}>
        Predict results and play against your mates.{' '}
        <Text style={styles.headlineAccent}>Who knows more sport??</Text>
      </Text>

      <View style={styles.demoCard}>
        <View style={styles.demoTop}>
          <Text style={styles.demoTeam}>Hawthorn Hawks</Text>
          <View style={styles.demoOu}>
            <View style={styles.demoOuCircle}>
              <Text style={styles.demoOuCircleText}>O/U</Text>
            </View>
            <Text style={styles.demoOuValue}>16.5</Text>
          </View>
        </View>
        <View style={styles.demoPills}>
          <View style={[styles.demoPill, styles.demoPillOver]}>
            <Text style={styles.demoPillText}>OVER</Text>
          </View>
          <View style={styles.demoPill}>
            <Text style={styles.demoPillTextMuted}>UNDER</Text>
          </View>
        </View>
        <Text style={styles.demoCaption}>One line. One call. Bragging rights all season.</Text>
      </View>

      <View style={styles.features}>
        {FEATURES.map((item) => (
          <View key={item.kicker} style={styles.feature}>
            <Text style={styles.featureKicker}>{item.kicker}</Text>
            <Text style={styles.featureTitle}>{item.title}</Text>
            <Text style={styles.featureDetail}>{item.detail}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    paddingBottom: 8,
  },
  seoIntro: {
    color: colors.textMuted,
    fontSize: Platform.select({ web: 15, default: 14 }) ?? 14,
    lineHeight: Platform.select({ web: 22, default: 20 }) ?? 20,
    fontWeight: '500',
    maxWidth: 560,
    marginBottom: 12,
  },
  headline: {
    color: colors.textSecondary,
    fontSize: Platform.select({ web: 22, default: 19 }) ?? 19,
    lineHeight: Platform.select({ web: 30, default: 27 }) ?? 27,
    fontWeight: '600',
    maxWidth: 520,
  },
  headlineAccent: {
    color: colors.textPrimary,
    fontWeight: '800',
  },
  demoCard: {
    marginTop: 22,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  demoTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  demoTeam: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  demoOu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  demoOuCircle: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoOuCircleText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  demoOuValue: {
    color: colors.accent,
    fontSize: 28,
    fontWeight: '900',
  },
  demoPills: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  demoPill: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: colors.pickInactive,
    borderWidth: 1,
    borderColor: colors.border,
  },
  demoPillOver: {
    backgroundColor: colors.pickActive,
    borderColor: '#60a5fa',
  },
  demoPillText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.8,
  },
  demoPillTextMuted: {
    color: colors.textMuted,
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.8,
  },
  demoCaption: {
    marginTop: 12,
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  features: {
    marginTop: 20,
    gap: 10,
  },
  feature: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  featureKicker: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  featureTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 4,
  },
  featureDetail: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
});
