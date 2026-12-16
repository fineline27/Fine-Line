import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTopMenu } from './AppTopMenu';
import { colors } from '../theme/colors';

export function NflBrowseComingSoon() {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.inner}>
        <Pressable onPress={() => router.replace('/home')} style={styles.back}>
          <Text style={styles.backText}>← All sports</Text>
        </Pressable>
        <AppTopMenu active="home" />
        <Text style={styles.title}>NFL</Text>
        <Text style={styles.body}>
          Win-total O/U for all 32 teams is on the way — same Fine Line format as AFL and NBA.
          Check back soon, or preview AFL and NBA cards from the home screen.
        </Text>
        <Pressable style={styles.button} onPress={() => router.replace('/home')}>
          <Text style={styles.buttonText}>Back to sports</Text>
        </Pressable>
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
  back: {
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  backText: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 15,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 8,
  },
  body: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 12,
  },
  button: {
    marginTop: 24,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
});