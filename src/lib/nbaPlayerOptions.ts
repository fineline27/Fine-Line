import playerNames from '../data/nba-players.json';

/** Current NBA player names (ESPN roster snapshot in repo). Run `npm run refresh:nba-players` to update. */
export const NBA_PLAYER_OPTIONS: string[] = playerNames as string[];

export { filterOptions, canonicalOption } from './playerOptionSearch';
