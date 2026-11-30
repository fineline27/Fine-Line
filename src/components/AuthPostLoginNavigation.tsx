import { usePathname, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';

import { isSupabaseConfigured, getSupabaseClient } from '../lib/supabase';

const AUTH_PATHS = new Set(['/login', '/sign-up', '/auth/callback']);

/** After sign-in from an auth screen, open Home once (do not redirect while browsing). */
export function AuthPostLoginNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = getSupabaseClient();
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session && AUTH_PATHS.has(pathnameRef.current)) {
        router.replace('/home');
      }
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, [router]);

  return null;
}