import playerNames from '../data/afl-players.json';

/** AFL player suggestions for Brownlow / Rising Star. Run `npm run refresh:afl-players` to update from AFL.com.au. */
export const AFL_PLAYER_OPTIONS: string[] = playerNames as string[];

export { filterOptions, canonicalOption } from './playerOptionSearch';