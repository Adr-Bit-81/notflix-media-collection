export function getPosterUrl(url: string | null): string {
  if (!url || url === 'N/A') return '';
  return url;
}

export function parseGenres(genresJson: string): string[] {
  try {
    const parsed = JSON.parse(genresJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function parseCast(castJson: string | null): string[] {
  if (!castJson) return [];
  try {
    const parsed = JSON.parse(castJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function formatMediaType(type: string): string {
  switch (type) {
    case 'dvd': return 'DVD';
    case 'bluray': return 'Blu-ray';
    case '4k_bluray': return '4K Blu-ray';
    case 'digital': return 'Digital';
    default: return type;
  }
}

export function formatRuntime(minutes: number | null): string {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
