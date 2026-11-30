import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { isSupabaseConfigured, getSupabaseClient } from '../lib/supabase';

/** After every sign-in, send players to Home to choose sport (not straight to My picks). */
export function AuthPostLoginNavigation() {
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = getSupabaseClient();
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        router.replace('/home');
      }
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, [router]);

  return null;
}