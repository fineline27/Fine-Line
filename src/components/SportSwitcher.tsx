import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SPORT_OPTIONS, useSport, type SportId } from '../contexts/SportContext';
import { useReturningPlayer } from '../hooks/useReturningPlayer';
import { isSportPicksOpen, isSportSelectableOnHome } from '../lib/sportAvailability';
import { colors } from '../theme/colors';

type Props = {
  /** When true, navigates to My picks after changing sport. */
  navigateToPicks?: boolean;
};

export function SportSwitcher({ navigateToPicks = false }: Props) {
  const { sport, setSport } = useSport();
  const { isReturning } = useReturningPlayer();
  const options = SPORT_OPTIONS.filter(
    (o) => o.available && isSportSelectableOnHome(o.id, isReturning),
  );

  async function onSelect(id: SportId) {
    if (sport === id) {
      return;
    }
    await setSport(id);
    if (navigateToPicks) {
      router.replace('/');
    }
  }

  return (
    <View style={styles.row} accessibilityRole="tablist">
      {options.map((option) => {
        const active = sport === option.id;
        const picksOpen = isSportPicksOpen(option.id);
        return (
          <Pressable
            key={option.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => void onSelect(option.id)}
            style={({ pressed }) => [
              styles.chip,
              active && styles.chipActive,
              picksOpen && !active && styles.chipOpen,
              pressed && styles.chipPressed,
            ]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{option.label}</Text>
            {picksOpen && !active ? (
              <Text style={styles.openHint}>Open</Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  chipOpen: {
    borderColor: 'rgba(34, 197, 94, 0.35)',
  },
  chipPressed: {
    opacity: 0.88,
  },
  chipText: {
    color: colors.textSecondary,
    fontWeight: '700',
    fontSize: 13,
  },
  chipTextActive: {
    color: colors.textPrimary,
  },
  openHint: {
    color: colors.statusOnTrack,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
});