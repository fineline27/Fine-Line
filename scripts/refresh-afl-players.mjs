#!/usr/bin/env node
/**
 * Refreshes src/data/afl-players.json from AFL.com.au squad API (ESPN AFL rosters are often empty).
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'src/data/afl-players.json');
const AFL_API = 'https://aflapi.afl.com.au/afl/v2';
const USER_AGENT = 'FineLinePlayerRefresh/1.0 (https://github.com/fineline27/Fine-Line)';
const DEFAULT_SQUAD_YEAR = '2027';

const all = [];

async function aflGet(path, params = {}) {
  const url = new URL(`${AFL_API}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) {
    throw new Error(`${path}: HTTP ${res.status}`);
  }
  return res.json();
}

/** Resolve compSeasonId for a Toyota AFL Premiership year (default 2027 for Fine Line picks). */
async function resolveCompSeasonId(targetYear) {
  const fromEnv = process.env.AFL_COMP_SEASON_ID?.trim();
  if (fromEnv) {
    return { id: fromEnv, name: `(env AFL_COMP_SEASON_ID=${fromEnv})` };
  }

  const year = String(targetYear);
  const label = `${year} Toyota AFL Premiership`;
  const seasons = new Map();

  for (let page = 0; page < 60; page += 1) {
    const json = await aflGet('matches', { competitionId: 1, pageSize: 100, page });
    const matches = json.matches ?? [];
    if (matches.length === 0) {
      break;
    }
    for (const match of matches) {
      const cs = match.compSeason;
      if (cs?.id && cs?.name) {
        seasons.set(cs.id, cs.name);
      }
      if (cs?.id && cs.name === label) {
        return { id: String(cs.id), name: cs.name };
      }
    }
    const numPages = json.meta?.pagination?.numPages;
    if (typeof numPages === 'number' && page + 1 >= numPages) {
      break;
    }
  }

  for (const [id, name] of seasons) {
    if (name === label) {
      return { id: String(id), name };
    }
  }

  const fallback = [...seasons.entries()]
    .filter(([, name]) => name.includes('Toyota AFL Premiership'))
    .sort((a, b) => b[0] - a[0])[0];

  if (fallback) {
    console.warn(
      `No comp season for ${label}; using latest premiership: ${fallback[1]} (id ${fallback[0]})`,
    );
    return { id: String(fallback[0]), name: fallback[1] };
  }

  throw new Error(`Could not resolve AFL comp season for ${year}`);
}

function playerLabel(entry) {
  const p = entry.player ?? entry;
  const first = (p.firstName ?? '').trim();
  const last = (p.surname ?? '').trim();
  const full = [first, last].filter(Boolean).join(' ');
  return full || p.displayName || p.name || null;
}

async function loadSquad(teamId, compSeasonId) {
  const json = await aflGet('squads', {
    teamId,
    compSeasonId,
    pageSize: 1000,
  });
  for (const row of json.squad?.players ?? []) {
    const name = playerLabel(row);
    if (name) {
      all.push(name);
    }
  }
}

const targetYear =
  process.env.AFL_SQUAD_YEAR?.trim() || DEFAULT_SQUAD_YEAR;
const { id: compSeasonId, name: compSeasonName } = await resolveCompSeasonId(targetYear);
console.log(`Using ${compSeasonName} (compSeasonId ${compSeasonId})`);

const teamsJson = await aflGet('teams', { pageSize: 100 });
const menTeams = (teamsJson.teams ?? []).filter(
  (t) => t.teamType === 'MEN' && !['VIC', 'ALLS'].includes(t.abbreviation),
);

for (const team of menTeams) {
  if (team.id) {
    try {
      await loadSquad(team.id, compSeasonId);
      console.log(`  ${team.abbreviation ?? team.id}: ok`);
    } catch (err) {
      console.warn(`  ${team.abbreviation ?? team.id}: ${err.message}`);
    }
  }
}

const unique = [...new Set(all)].sort((a, b) => a.localeCompare(b));
if (unique.length === 0) {
  console.log('No squad data — keeping existing src/data/afl-players.json');
  process.exit(0);
}

writeFileSync(outPath, `${JSON.stringify(unique, null, 2)}\n`);
console.log(`Wrote ${unique.length} players to ${outPath}`);