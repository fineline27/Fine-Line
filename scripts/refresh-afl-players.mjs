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

/** Finds compSeasonId for the current calendar year's Toyota AFL Premiership. */
async function resolveCompSeasonId() {
  const fromEnv = process.env.AFL_COMP_SEASON_ID?.trim();
  if (fromEnv) {
    return fromEnv;
  }

  const year = String(new Date().getFullYear());
  const json = await aflGet('matches', { competitionId: 1, pageSize: 40 });
  for (const match of json.matches ?? []) {
    const id = match.compSeason?.id;
    const name = match.compSeason?.name ?? '';
    if (id && name.includes(year) && name.includes('Premiership')) {
      return String(id);
    }
  }
  return '85';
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

const compSeasonId = await resolveCompSeasonId();
console.log(`Using compSeasonId ${compSeasonId}`);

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