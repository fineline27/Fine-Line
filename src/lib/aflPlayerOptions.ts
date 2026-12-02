import playerNames from '../data/afl-players.json';
import risingStarNames from '../data/afl-rising-star-candidates.json';

/** AFL player suggestions (squads + 2026 national draft). Run `npm run refresh:afl-players`. */
export const AFL_PLAYER_OPTIONS: string[] = playerNames as string[];

/** 2026 draftees plus 2025 second-year players — used for Rising Star tiebreaker search. */
export const AFL_RISING_STAR_OPTIONS: string[] = risingStarNames as string[];

export { filterOptions, canonicalOption } from './playerOptionSearch';