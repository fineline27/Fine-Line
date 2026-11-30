import { useEffect, useState } from 'react';

import { useSport } from '../contexts/SportContext';
import type { SportId } from '../contexts/SportContext';
import {
  formatSeasonLockCountdown,
  formatSeasonLockLocalDate,
  getSeasonLockDate,
  isPickEditingLocked,
  msUntilSeasonLock,
} from '../lib/seasonLock';

export function useSeasonLock() {
  const { sport } = useSport();
  const sportId = (sport ?? 'NBA') as SportId;
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const locked = isPickEditingLocked(sportId, now);
  const msRemaining = msUntilSeasonLock(sportId, now);

  return {
    locked,
    sportId,
    lockAt: getSeasonLockDate(sportId),
    lockAtLabel: formatSeasonLockLocalDate(sportId),
    countdownLabel: formatSeasonLockCountdown(msRemaining),
    msRemaining,
  };
}
