import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  style?: StyleProp<ViewStyle>;
};

/** Neutral label while picks are open and no win-pace scoring applies yet. */
export function PreseasonPickBadge({ style }: Props) {
  return (
    <View style={[styles.badge, style]}>
      <Text style={styles.text}>Season not started</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
  },
  text: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
});