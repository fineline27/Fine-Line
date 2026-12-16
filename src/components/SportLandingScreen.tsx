import { Link, router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTopMenu } from './AppTopMenu';
import { useAuth } from '../contexts/AuthContext';
import { SPORT_OPTIONS, type SportId } from '../contexts/SportContext';
import { useReturningPlayer } from '../hooks/useReturningPlayer';
import {
  isSportPicksOpen,
  landingSportDescription,
  sortSportsForHome,
  sportHomeBadge,
} from '../lib/sportAvailability';
import { colors } from '../theme/colors';

const LANDING_SPORT_ORDER: SportId[] = ['AFL', 'NBA', 'NFL'];

function badgeLabel(kind: ReturnType<typeof sportHomeBadge> | 'coming_soon'): string | null {
  switch (kind) {
    case 'coming_soon':
      return 'Coming soon';
    case 'season_locked':
      return 'Season locked';
    case 'pick_now':
      return 'Pick now';
    default:
      return null;
  }
}

export function SportLandingScreen() {
  const { session } = useAuth();
  const { isReturning } = useReturningPlayer();

  const landingOptions = useMemo(() => {
    const byId = new Map(SPORT_OPTIONS.map((o) => [o.id, o]));
    return LANDING_SPORT_ORDER.map((id) => byId.get(id)).filter(Boolean) as typeof SPORT_OPTIONS;
  }, []);

  const sortedOptions = useMemo(() => sortSportsForHome(landingOptions), [landingOptions]);

  function openSportPreview(id: SportId) {
    router.push(`/browse/${id}`);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.inner}>
        <AppTopMenu active="home" />
        <Text style={styles.brand}>Fine Line</Text>
        <Text style={styles.title}>Season win-total O/U</Text>
        <Text style={styles.subtitle}>
          Choose a sport to preview the full pick card — lines, teams, and format. Sign up free to
          lock OVER / UNDER and join the overall pool.
        </Text>

        {sortedOptions.map((option) => {
          const isNfl = option.id === 'NFL';
          const badge =
            isNfl || !option.available
              ? 'coming_soon'
              : sportHomeBadge(option);
          const badgeText = badgeLabel(badge);
          const picksOpen = option.available && isSportPicksOpen(option.id);
          return (
            <Pressable
              key={option.id}
              onPress={() => openSportPreview(option.id)}
              style={({ pressed }) => [
                styles.card,
                badge === 'pick_now' && styles.cardRecommended,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.cardRow}>
                <Text style={styles.cardTitle}>{option.label}</Text>
                {badgeText ? (
                  <View
                    style={[
                      styles.lockBadge,
                      badge === 'pick_now' && styles.pickNowBadge,
                      badge === 'season_locked' && styles.seasonLockedBadge,
                    ]}
                  >
                    <Text
                      style={[styles.lockText, badge === 'pick_now' && styles.pickNowText]}
                    >
                      {badgeText}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.selectHint}>Preview</Text>
                )}
              </View>
              <Text style={styles.cardDesc}>
                {landingSportDescription(option, isReturning)}
              </Text>
              {picksOpen ? (
                <Text style={styles.newUserHint}>Tap to browse picks · sign up to play</Text>
              ) : isNfl ? (
                <Text style={styles.newUserHint}>Tap for a sneak peek</Text>
              ) : null}
            </Pressable>
          );
        })}

        {!session ? (
          <View style={styles.authRow}>
            <Link href="/home?auth=sign-up" asChild>
              <Pressable style={styles.signUpBtn}>
                <Text style={styles.signUpText}>Sign up free</Text>
              </Pressable>
            </Link>
            <Link href="/home?auth=sign-in" asChild>
              <Pressable style={styles.logInBtn}>
                <Text style={styles.logInText}>Log in</Text>
              </Pressable>
            </Link>
          </View>
        ) : (
          <Pressable onPress={() => router.push('/')} style={styles.myPicksLink}>
            <Text style={styles.myPicksText}>Go to My picks</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  brand: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
  },
  subtitle: {
    color: colors.textSecondary,
    marginTop: 10,
    marginBottom: 22,
    lineHeight: 20,
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardRecommended: {
    borderColor: 'rgba(34, 197, 94, 0.45)',
  },
  cardPressed: {
    opacity: 0.9,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  cardDesc: {
    color: colors.textSecondary,
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
  },
  selectHint: {
    color: colors.accent,
    fontWeight: '700',
  },
  lockBadge: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickNowBadge: {
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    borderColor: 'rgba(34, 197, 94, 0.35)',
  },
  seasonLockedBadge: {
    backgroundColor: colors.surfaceElevated,
  },
  lockText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  pickNowText: {
    color: colors.statusOnTrack,
  },
  newUserHint: {
    marginTop: 8,
    color: colors.statusOnTrack,
    fontSize: 12,
    fontWeight: '700',
  },
  authRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  signUpBtn: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  signUpText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  logInBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  logInText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  myPicksLink: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  myPicksText: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 15,
  },
});