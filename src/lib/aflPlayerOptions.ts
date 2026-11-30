import playerNames from '../data/afl-players.json';

/** AFL player suggestions for Brownlow / Rising Star. Run `npm run refresh:afl-players` to extend when a source is available. */
export const AFL_PLAYER_OPTIONS: string[] = playerNames as string[];

export { filterOptions, canonicalOption } from './playerOptionSearch';