import { Stack } from 'expo-router';

/**
 * Main app screens (home, picks, league) — stack only; no bottom tab bar.
 * Use AppTopMenu and in-screen links to move between them.
 */
export default function MainScreensLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}