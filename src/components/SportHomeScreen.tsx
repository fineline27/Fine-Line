import { Redirect, router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../contexts/AuthContext';
import { SPORT_OPTIONS, useSport } from '../contexts/SportContext';
import { useReturningPlayer } from '../hooks/useReturningPlayer';
import {
  isSportPicksOpen,
  isSportSelectableOnHome,
  sortSportsForHome,
  sportHomeBadge,
  sportHomeDescription,
} from '../lib/sportAvailability';
import { colors } from '../theme/colors';

function badgeLabel(kind: ReturnType<typeof sportHomeBadge>): string | null {
  switch (kind) {
    case 'coming_soon':
      return 'Locked';
    case 'season_locked':
      return 'Season locked';
    case 'pick_now':
      return 'Pick now';
    default:
      return null;
  }
}

export function SportHomeScreen() {
  const { session, isLoading: authLoading } = useAuth();
  const { sport, savedSport, setSport } = useSport();
  const { isReturning } = useReturningPlayer();

  const sortedOptions = useMemo(() => sortSportsForHome(SPORT_OPTIONS), []);
  const anyPicksOpen = useMemo(
    () => SPORT_OPTIONS.some((o) => o.available && isSportPicksOpen(o.id)),
    [],
  );

  if (!authLoading && !session) {
    return <Redirect href="/login" />;
  }

  async function onSelectSport(id: (typeof SPORT_OPTIONS)[number]['id']) {
    if (sport === id) {
      router.replace('/');
      return;
    }
    await setSport(id);
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Text style={styles.brand}>Fine Line</Text>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.heading}>Choose a sport</Text>
      <Text style={styles.subtitle}>
        {sport
          ? 'You can switch sport anytime from here. Friend leagues are optional later.'
          : anyPicksOpen
            ? 'Pick a sport below to open My picks. Try one marked Pick now — you’ll join the overall pool automatically.'
            : "Pick a sport below to open My picks — you'll join the overall pool automatically. Friend leagues are optional later."}
      </Text>

      {sortedOptions.map((option) => {
        const selectable = isSportSelectableOnHome(option.id, isReturning);
        const unavailable = !option.available || !selectable;
        const badge = !selectable && option.id === 'NBA' ? 'coming_soon' : sportHomeBadge(option);
        const badgeText = badgeLabel(badge);
        const isCurrent = sport === option.id;
        const isSaved = !sport && savedSport === option.id;
        const picksOpen = selectable && isSportPicksOpen(option.id);
        return (
          <Pressable
            key={option.id}
            disabled={unavailable}
            onPress={() => {
              if (selectable) {
                void onSelectSport(option.id);
              }
            }}
            style={({ pressed }) => [
              styles.card,
              (isCurrent || isSaved) && styles.cardActive,
              badge === 'pick_now' && styles.cardRecommended,
              unavailable && styles.cardLocked,
              pressed && selectable && styles.cardPressed,
            ]}
          >
            <View style={styles.cardRow}>
              <Text style={[styles.cardTitle, unavailable && styles.textMuted]}>{option.label}</Text>
              {badgeText ? (
                <View
                  style={[
                    styles.lockBadge,
                    badge === 'pick_now' && styles.pickNowBadge,
                    badge === 'season_locked' && styles.seasonLockedBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.lockText,
                      badge === 'pick_now' && styles.pickNowText,
                    ]}
                  >
                    {badgeText}
                  </Text>
                </View>
              ) : (
                <Text style={styles.selectHint}>
                  {isCurrent ? 'Continue' : isSaved ? 'Select again' : 'Select'}
                </Text>
              )}
            </View>
            <Text style={[styles.cardDesc, unavailable && styles.textMuted]}>
              {sportHomeDescription(option, isReturning)}
            </Text>
            {picksOpen && !isCurrent ? (
              <Text style={styles.newUserHint}>Picks open — new and returning players welcome</Text>
            ) : null}
          </Pressable>
        );
      })}

      {sport ? (
        <Pressable onPress={() => router.replace('/')} style={styles.backToPicks}>
          <Text style={styles.backToPicksText}>Continue to My picks</Text>
        </Pressable>
      ) : (
        <Text style={styles.chooseHint}>Select a sport above to open My picks.</Text>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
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
    fontSize: 28,
    fontWeight: '800',
  },
  heading: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  subtitle: {
    color: colors.textSecondary,
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardActive: {
    borderColor: colors.accent,
  },
  cardRecommended: {
    borderColor: 'rgba(34, 197, 94, 0.45)',
  },
  cardLocked: {
    opacity: 0.55,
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
  },
  textMuted: {
    color: colors.textMuted,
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
  backToPicks: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  backToPicksText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 15,
  },
  chooseHint: {
    marginTop: 12,
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
});