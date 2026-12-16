import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';

import { HomeAuthOverlay } from '../../components/HomeAuthOverlay';
import { PicksSelectionView } from '../../components/PicksSelectionView';
import { useAuth } from '../../contexts/AuthContext';

function parseAuthParam(value: string | string[] | undefined): 'sign-in' | 'sign-up' | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === 'sign-in' || raw === 'sign-up') {
    return raw;
  }
  return null;
}

export default function HomeTabScreen() {
  const { session, isLoading: authLoading } = useAuth();
  const params = useLocalSearchParams<{ auth?: string | string[] }>();
  const authMode = parseAuthParam(params.auth);
  const closeAuth = useCallback(() => {
    router.replace('/home');
  }, []);

  return (
    <>
      <PicksSelectionView
        menuActive="home"
        selectionEnabled={!authLoading && Boolean(session)}
      />
      {!authLoading && !session && authMode ? (
        <HomeAuthOverlay mode={authMode} onClose={closeAuth} />
      ) : null}
    </>
  );
}