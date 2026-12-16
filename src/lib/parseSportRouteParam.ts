import type { SportId } from '../contexts/SportContext';

export function parseSportRouteParam(raw: string | string[] | undefined): SportId | null {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim().toUpperCase();
  if (value === 'AFL' || value === 'NBA' || value === 'NFL') {
    return value;
  }
  return null;
}