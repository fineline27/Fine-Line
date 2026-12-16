import { router, useFocusEffect, useLocalSearchParams, usePathname } from 'expo-router';
import { useCallback } from 'react';

import { HomeAuthOverlay } from '../../components/HomeAuthOverlay';
import { SportLandingScreen } from '../../components/SportLandingScreen';
import { useAuth } from '../../contexts/AuthContext';
import { useSport } from '../../contexts/SportContext';
import { useWebDocumentSeo } from '../../lib/useWebDocumentSeo';

function parseAuthParam(value: string | string[] | undefined): 'sign-in' | 'sign-up' | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === 'sign-in' || raw === 'sign-up') {
    return raw;
  }
  return null;
}

export default function HomeTabScreen() {
  const pathname = usePathname();
  useWebDocumentSeo(pathname || '/home');
  const { session, isLoading: authLoading } = useAuth();
  const { clearSport } = useSport();
  const params = useLocalSearchParams<{ auth?: string | string[] }>();
  const authMode = parseAuthParam(params.auth);
  const closeAuth = useCallback(() => {
    router.replace('/home');
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!session) {
        void clearSport();
      }
    }, [session, clearSport]),
  );

  return (
    <>
      <SportLandingScreen />
      {!authLoading && !session && authMode ? (
        <HomeAuthOverlay mode={authMode} onClose={closeAuth} />
      ) : null}
    </>
  );
}