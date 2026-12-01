import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { AppErrorBoundary } from '../components/AppErrorBoundary';
import { AuthPostLoginNavigation } from '../components/AuthPostLoginNavigation';
import { SupabaseSetupScreen } from '../components/SupabaseSetupScreen';
import { AuthProvider } from '../contexts/AuthContext';
import { LeagueProvider } from '../contexts/LeagueContext';
import { SportProvider } from '../contexts/SportContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { SITE_SEO, WEB_DOCUMENT_TITLE } from '../lib/siteSeo';
import { colors } from '../theme/colors';

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = WEB_DOCUMENT_TITLE;
      let descriptionMeta = document.querySelector('meta[name="description"]');
      if (!descriptionMeta) {
        descriptionMeta = document.createElement('meta');
        descriptionMeta.setAttribute('name', 'description');
        document.head.appendChild(descriptionMeta);
      }
      descriptionMeta.setAttribute('content', SITE_SEO.description);
    }
  }, []);

  if (!isSupabaseConfigured()) {
    return (
      <>
        <StatusBar style="light" />
        <SupabaseSetupScreen />
      </>
    );
  }

  return (
    <AppErrorBoundary>
      <AuthProvider>
        <SportProvider>
          <LeagueProvider>
            <StatusBar style="light" />
            <AuthPostLoginNavigation />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
              }}
            />
          </LeagueProvider>
        </SportProvider>
      </AuthProvider>
    </AppErrorBoundary>
  );
}
