export type Palette = 'editorial' | 'classic';
export type ThemeMode = 'system' | 'light' | 'dark';

export const PALETTES: readonly Palette[] = ['editorial', 'classic'];
export const THEME_STORAGE_KEY = 'fourfold-theme';
export const PALETTE_STORAGE_KEY = 'fourfold-palette';

export const THEME_COLORS: Record<Palette, { light: string; dark: string }> = {
  editorial: { light: '#f8f9f8', dark: '#121614' },
  classic: { light: '#f6f5f0', dark: '#1b1b19' },
};

export function isValidPalette(value: unknown): value is Palette {
  return value === 'editorial' || value === 'classic';
}

export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function resolvePalette(defaultPalette: Palette = 'editorial'): Palette {
  if (typeof window === 'undefined') return defaultPalette;
  try {
    const queryPalette = new URLSearchParams(window.location.search).get('palette');
    if (isValidPalette(queryPalette)) return queryPalette;
    const stored = window.localStorage.getItem(PALETTE_STORAGE_KEY);
    if (isValidPalette(stored)) return stored;
  } catch {
    // Fall back to configured default when storage/URL is unavailable.
  }
  return defaultPalette;
}

export function resolveThemeMode(defaultMode: ThemeMode = 'system'): ThemeMode {
  if (typeof window === 'undefined') return defaultMode;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidThemeMode(stored)) return stored;
  } catch {
    // Fall back to configured default when storage is unavailable.
  }
  return defaultMode;
}

export function resolveEffectiveTheme(mode?: string | null): 'light' | 'dark' {
  if (mode === 'light' || mode === 'dark') return mode;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function syncThemeColorMeta(palette: Palette, effective: 'light' | 'dark'): void {
  if (typeof document === 'undefined') return;
  const color = THEME_COLORS[palette][effective];
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', color);
  });
}

export function applyPalette(palette: Palette, persist = false): Palette {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.palette = palette;
    const effective = resolveEffectiveTheme(document.documentElement.dataset.theme);
    syncThemeColorMeta(palette, effective);
  }
  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PALETTE_STORAGE_KEY, palette);
    } catch {
      // Ignore storage failures in private browsing modes.
    }
  }
  return palette;
}

export function applyTheme(mode: ThemeMode, persist = false): 'light' | 'dark' {
  const effective = resolveEffectiveTheme(mode);
  if (typeof document !== 'undefined') {
    if (mode === 'light' || mode === 'dark') {
      document.documentElement.dataset.theme = mode;
    } else {
      delete document.documentElement.dataset.theme;
    }
    const currentPalette = isValidPalette(document.documentElement.dataset.palette)
      ? document.documentElement.dataset.palette
      : 'editorial';
    syncThemeColorMeta(currentPalette, effective);
  }
  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage failures in private browsing modes.
    }
  }
  return effective;
}

export function togglePalette(): Palette {
  const current = isValidPalette(document.documentElement.dataset.palette)
    ? document.documentElement.dataset.palette
    : 'editorial';
  const next: Palette = current === 'editorial' ? 'classic' : 'editorial';
  return applyPalette(next, true);
}

export function toggleTheme(): 'light' | 'dark' {
  const effective = resolveEffectiveTheme(document.documentElement.dataset.theme);
  const next: ThemeMode = effective === 'dark' ? 'light' : 'dark';
  return applyTheme(next, true);
}

export function initTheme(
  defaultPalette: Palette = 'editorial',
  defaultMode: ThemeMode = 'system',
): { palette: Palette; effective: 'light' | 'dark' } {
  const palette = resolvePalette(defaultPalette);
  const mode = resolveThemeMode(defaultMode);
  applyPalette(palette, false);
  const effective = applyTheme(mode, false);
  return { palette, effective };
}
