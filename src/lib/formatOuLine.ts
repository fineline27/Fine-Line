/** Display season win-total line (Supabase decimal may arrive as string). */
export function formatOuLine(value: number | string | null | undefined): string {
  const n = typeof value === 'string' ? Number(value.trim()) : value;
  if (n == null || !Number.isFinite(n)) {
    return '—';
  }
  return n.toFixed(1);
}

export function parseOuLine(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value);
    if (Number.isFinite(n)) {
      return n;
    }
  }
  return NaN;
}