import { useCallback, useEffect, useRef } from 'react';

/**
 * Bumps a generation when `resetKey` changes and ignores stale async results
 * whose generation is older than the current one.
 */
export function useAsyncGeneration(resetKey: string | null | undefined) {
  const generationRef = useRef(0);

  useEffect(() => {
    generationRef.current += 1;
  }, [resetKey]);

  const nextGeneration = useCallback(() => {
    generationRef.current += 1;
    return generationRef.current;
  }, []);

  const isStale = useCallback((generation: number) => generation !== generationRef.current, []);

  return { nextGeneration, isStale, generation: generationRef };
}