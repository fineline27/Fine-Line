import { Redirect, router, useLocalSearchParams, usePathname } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HomeAuthOverlay } from '../../components/HomeAuthOverlay';
import { PicksSelectionView } from '../../components/PicksSelectionView';
import { useAuth } from '../../contexts/AuthContext';
import { useSport } from '../../contexts/SportContext';
import { useReturningPlayer } from '../../hooks/useReturningPlayer';
import { parseSportRouteParam } from '../../lib/parseSportRouteParam';
import { useWebDocumentSeo } from '../../lib/useWebDocumentSeo';
import { colors } from '../../theme/colors';

function parseAuthParam(value: string | string[] | undefined): 'sign-in' | 'sign-up' | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === 'sign-in' || raw === 'sign-up') {
    return raw;
  }
  return null;
}

export default function BrowseSportScreen() {
  const pathname = usePathname();
  useWebDocumentSeo(pathname ?? '');
  const { sport: sportParam, auth } = useLocalSearchParams<{
    sport: string;
    auth?: string | string[];
  }>();
  const sportId = parseSportRouteParam(sportParam);
  const { session, isLoading: authLoading } = useAuth();
  const { setSport, isLoading: sportLoading } = useSport();
  const { isReturning, loading: returningLoading } = useReturningPlayer();
  const authMode = parseAuthParam(auth);

  useEffect(() => {
    if (sportId) {
      void setSport(sportId);
    }
  }, [sportId, setSport]);

  const closeAuth = useCallback(() => {
    if (sportId) {
      router.replace(`/browse/${sportId}`);
    } else {
      router.replace('/home');
    }
  }, [sportId]);

  if (!sportId) {
    return <Redirect href="/home" />;
  }

  const selectionEnabled =
    !authLoading &&
    !sportLoading &&
    !returningLoading &&
    Boolean(session) &&
    (sportId !== 'NBA' || isReturning);

  const needsReturningNote =
    Boolean(session) && sportId === 'NBA' && !returningLoading && !isReturning;

  return (
    <>
      <View style={styles.shell}>
        <Pressable onPress={() => router.replace('/home')} style={styles.back}>
          <Text style={styles.backText}>← Home</Text>
        </Pressable>
        {needsReturningNote ? (
          <Text style={styles.nbaNote}>NBA picks: returning players only. AFL is open to everyone.</Text>
        ) : null}
        <PicksSelectionView
          menuActive="home"
          selectionEnabled={selectionEnabled}
          hideSportSwitcher
        />
      </View>
      {!authLoading && !session && authMode ? (
        <HomeAuthOverlay
          mode={authMode}
          onClose={closeAuth}
          successHref={`/browse/${sportId}`}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.background,
  },
  back: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    alignSelf: 'flex-start',
  },
  backText: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 15,
  },
  nbaNote: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
});