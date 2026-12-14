export const READ_STORAGE_KEY = 'fourfold-read';
const MAX_READ_ITEMS = 200;

export function normalizeReadPath(input: string): string {
  if (!input) return '/';
  let pathname = input.trim();
  if (/^https?:\/\//i.test(pathname)) {
    try {
      pathname = new URL(pathname).pathname;
    } catch {
      // Keep original string if URL parsing fails.
    }
  }
  pathname = pathname.split(/[?#]/)[0] || '/';
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;
  if (!pathname.endsWith('/')) pathname = `${pathname}/`;
  return pathname;
}

export function parseReadList(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map(normalizeReadPath);
  } catch {
    return [];
  }
}

export function loadReadSet(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    return new Set(parseReadList(window.localStorage.getItem(READ_STORAGE_KEY)));
  } catch {
    return new Set();
  }
}

export function markRead(path: string): void {
  if (typeof window === 'undefined') return;
  const key = normalizeReadPath(path);
  try {
    const current = parseReadList(window.localStorage.getItem(READ_STORAGE_KEY));
    if (current.includes(key)) return;
    const next = [...current, key].slice(-MAX_READ_ITEMS);
    window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage unavailability; reading continues normally.
  }
}

export function paintReadNodes(root?: ParentNode): void {
  if (typeof document === 'undefined') return;
  const targetRoot = root ?? document;
  const read = loadReadSet();
  if (read.size === 0) return;
  targetRoot.querySelectorAll<HTMLElement>('[data-read-path]').forEach((element) => {
    const targetPath = normalizeReadPath(element.dataset.readPath ?? '');
    if (read.has(targetPath)) {
      element.classList.add('is-read');
    }
  });
}
