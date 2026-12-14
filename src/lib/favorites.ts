export const FAVORITES_KEY = 'fourfold-favorites';

export interface FavoriteItem {
  path: string;
  title: string;
  type?: string;
  date?: string;
}

export function normalizeFavorites(raw: unknown): FavoriteItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const items: FavoriteItem[] = [];

  for (const entry of raw) {
    if (typeof entry === 'string') {
      const path = entry.trim();
      if (!path.startsWith('/') || seen.has(path)) continue;
      seen.add(path);
      items.push({ path, title: path });
      continue;
    }
    if (entry && typeof entry === 'object') {
      const candidate = entry as Record<string, unknown>;
      const path = typeof candidate.path === 'string' ? candidate.path.trim() : '';
      if (!path.startsWith('/') || seen.has(path)) continue;
      seen.add(path);
      const title =
        typeof candidate.title === 'string' && candidate.title.trim()
          ? candidate.title.trim()
          : path;
      const type =
        typeof candidate.type === 'string' && candidate.type.trim()
          ? candidate.type.trim()
          : undefined;
      const date =
        typeof candidate.date === 'string' && candidate.date.trim()
          ? candidate.date.trim()
          : undefined;
      items.push({
        path,
        title,
        ...(type ? { type } : {}),
        ...(date ? { date } : {}),
      });
    }
  }

  return items;
}

function read(): FavoriteItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(FAVORITES_KEY) ?? '[]');
    return normalizeFavorites(parsed);
  } catch {
    return [];
  }
}

function write(items: FavoriteItem[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
}

export function getFavorites(): FavoriteItem[] {
  return read();
}

export function isFavorite(path: string): boolean {
  return read().some((item) => item.path === path);
}

export function toggleFavorite(input: string | FavoriteItem): boolean {
  const item: FavoriteItem =
    typeof input === 'string' ? { path: input, title: input } : input;
  const items = read();
  const exists = items.some((entry) => entry.path === item.path);
  const next = exists
    ? items.filter((entry) => entry.path !== item.path)
    : [...items, item];
  write(next);
  return !exists;
}

export function removeFavorite(path: string): FavoriteItem[] {
  const next = read().filter((entry) => entry.path !== path);
  write(next);
  return next;
}

export function clearFavorites(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(FAVORITES_KEY);
}
