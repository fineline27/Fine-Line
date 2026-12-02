#!/usr/bin/env node
/**
 * Refreshes AFL player suggestion lists from AFL.com.au squads plus curated draft classes.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'src/data/afl-players.json');
const risingStarOutPath = join(root, 'src/data/afl-rising-star-candidates.json');
const nationalDraft2026Path = join(root, 'src/data/afl-national-draft-2026.json');
const nationalDraft2025Path = join(root, 'src/data/afl-national-draft-2025.json');
const AFL_API = 'https://aflapi.afl.com.au/afl/v2';
const USER_AGENT = 'FineLinePlayerRefresh/1.0 (https://github.com/fineline27/Fine-Line)';
const DEFAULT_SQUAD_YEAR = '2027';

const squadNames = [];

function readNameList(path) {
  try {
    const raw = JSON.parse(readFileSync(path, 'utf8'));
    return Array.isArray(raw) ? raw.filter((n) => typeof n === 'string' && n.trim()) : [];
  } catch {
    return [];
  }
}

function mergeSorted(names) {
  return [...new Set(names)].sort((a, b) => a.localeCompare(b));
}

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
      squadNames.push(name);
    }
  }
}

/** Optional slow sync of prior draft year from the player index (run with AFL_REFRESH_DRAFT_API=1). */
async function syncDraftYearToFile(draftYear, outFile) {
  const found = [];
  for (let page = 0; page < 900; page += 1) {
    const json = await aflGet('players', { pageSize: 100, page });
    for (const p of json.players ?? []) {
      if (String(p.draftYear ?? '') === String(draftYear)) {
        const name = playerLabel(p);
        if (name) {
          found.push(name);
        }
      }
    }
    const numPages = json.meta?.pagination?.numPages;
    if (typeof numPages === 'number' && page + 1 >= numPages) {
      break;
    }
  }
  if (found.length > 0) {
    writeFileSync(outFile, `${JSON.stringify(mergeSorted(found), null, 2)}\n`);
    console.log(`Updated ${found.length} names in ${outFile}`);
  }
}

const targetYear = process.env.AFL_SQUAD_YEAR?.trim() || DEFAULT_SQUAD_YEAR;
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

if (process.env.AFL_REFRESH_DRAFT_API === '1') {
  console.log('Syncing AFL player index draft years (slow)…');
  await syncDraftYearToFile(2025, nationalDraft2025Path);
  await syncDraftYearToFile(2026, nationalDraft2026Path);
}

const nationalDraft2026 = readNameList(nationalDraft2026Path);
const nationalDraft2025 = readNameList(nationalDraft2025Path);

const allPlayers = mergeSorted([...squadNames, ...nationalDraft2026]);
if (allPlayers.length === 0) {
  console.log('No squad data — keeping existing src/data/afl-players.json');
  process.exit(0);
}

const risingStar = mergeSorted([...nationalDraft2026, ...nationalDraft2025]);

writeFileSync(outPath, `${JSON.stringify(allPlayers, null, 2)}\n`);
writeFileSync(risingStarOutPath, `${JSON.stringify(risingStar, null, 2)}\n`);
console.log(`Wrote ${allPlayers.length} players to ${outPath}`);
console.log(`Wrote ${risingStar.length} rising-star candidates to ${risingStarOutPath}`);