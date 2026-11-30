#!/usr/bin/env node
/**
 * Refreshes src/data/afl-players.json from ESPN AFL team squads.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'src/data/afl-players.json');

const all = [];

async function loadRoster(teamId) {
  const url = `https://site.api.espn.com/apis/site/v2/sports/australian-football/afl/teams/${teamId}/roster`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Roster ${teamId}: HTTP ${res.status}`);
  }
  const json = await res.json();
  for (const athlete of json.athletes ?? []) {
    const name = athlete.fullName ?? athlete.displayName;
    if (name) {
      all.push(name);
    }
  }
}

const teamsRes = await fetch(
  'https://site.api.espn.com/apis/site/v2/sports/australian-football/afl/teams?limit=18',
);
if (!teamsRes.ok) {
  throw new Error(`Teams list: HTTP ${teamsRes.status}`);
}
const teamsJson = await teamsRes.json();
const teams = teamsJson.sports?.[0]?.leagues?.[0]?.teams ?? [];

for (const entry of teams) {
  const id = entry.team?.id;
  if (id) {
    await loadRoster(id);
  }
}

const unique = [...new Set(all)].sort((a, b) => a.localeCompare(b));
if (unique.length === 0) {
  console.log('No ESPN roster data for AFL — keeping existing src/data/afl-players.json');
  process.exit(0);
}
writeFileSync(outPath, `${JSON.stringify(unique)}\n`);
console.log(`Wrote ${unique.length} players to ${outPath}`);