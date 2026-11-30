export function formatOverUnderSelections(overCount: number, underCount: number): string {
  const overs = `${overCount} Over${overCount === 1 ? '' : 's'}`;
  const unders = `${underCount} Under${underCount === 1 ? '' : 's'}`;
  return `${overs} · ${unders}`;
}