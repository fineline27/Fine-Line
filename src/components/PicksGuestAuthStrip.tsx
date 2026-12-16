import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { SportId } from '../contexts/SportContext';
import { colors } from '../theme/colors';

type Props = {
  sport: SportId;
};

/** Compact CTA above the team list — keeps picks visible without a full auth wall. */
export function PicksGuestAuthStrip({ sport }: Props) {
  const browseBase = `/browse/${sport}`;
  return (
    <View style={styles.wrap}>
      <Text style={styles.text} numberOfLines={2}>
        Tap OVER / UNDER on any team after you sign in — browse the full card below.
      </Text>
      <View style={styles.actions}>
        <Link href={`${browseBase}?auth=sign-up`} asChild>
          <Pressable style={styles.primary}>
            <Text style={styles.primaryText}>Sign up</Text>
          </Pressable>
        </Link>
        <Link href={`${browseBase}?auth=sign-in`} asChild>
          <Pressable style={styles.secondary}>
            <Text style={styles.secondaryText}>Log in</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  text: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  primary: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  primaryText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  secondary: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  secondaryText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
});