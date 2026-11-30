export function filterOptions(options: string[], query: string, limit = 12): string[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return options.slice(0, limit);
  }
  return options.filter((name) => name.toLowerCase().includes(q)).slice(0, limit);
}

export function canonicalOption(
  options: string[],
  value: string,
  allowCustom = false,
): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const found = options.find((o) => o.toLowerCase() === trimmed.toLowerCase());
  if (found) {
    return found;
  }
  return allowCustom ? trimmed : null;
}