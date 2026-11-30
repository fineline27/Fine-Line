import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { fetchIsReturningPlayer } from '../lib/returningPlayer';

export function useReturningPlayer() {
  const { user } = useAuth();
  const [isReturning, setIsReturning] = useState(false);
  const [loading, setLoading] = useState(Boolean(user));

  const refresh = useCallback(async () => {
    if (!user) {
      setIsReturning(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setIsReturning(await fetchIsReturningPlayer());
    } catch {
      setIsReturning(false);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { isReturning, loading, refresh };
}