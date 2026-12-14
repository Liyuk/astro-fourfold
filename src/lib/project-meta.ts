export type ProjectStatus = 'active' | 'maintained' | 'paused' | 'archived';

export interface ProjectMetaEntry {
  id: string;
  body?: string;
  data: {
    title: string;
    description: string;
    publishedAt: Date;
    updatedAt?: Date;
    status: ProjectStatus;
    type: string;
    highlight?: string;
    hero?: { src: string; alt: string; caption?: string };
    parentProject?: string;
    relatedResearch?: string[];
    externalUrl?: string;
    repositoryUrl?: string;
    tags?: string[];
  };
}

export interface ProjectPreview {
  src: string;
  alt: string;
  isSvg: boolean;
}

export interface GroupedProject<T extends ProjectMetaEntry> {
  entry: T;
  companions: T[];
  latestActivityDate: Date;
}

export interface ProjectsSummary {
  totalProjects: number;
  active: number;
  maintained: number;
  paused: number;
  archived: number;
  totalEntries: number;
}

const BODY_IMAGE_RE = /!\[([^\]]*)\]\(\s*(\/(?:photos|projects|images)\/[^\s)"]+)(?:\s+["'][^"']*["'])?\s*\)/i;

function slugTail(id: string): string {
  return id.replace(/^.*\//, '').replace(/\.(md|mdx)$/, '');
}

export function extractFirstBodyImage(body?: string): { src: string; alt: string } | undefined {
  if (!body) return undefined;
  const match = body.match(BODY_IMAGE_RE);
  if (!match) return undefined;
  return { src: match[2], alt: match[1].trim() };
}

export function getProjectPreview(entry: ProjectMetaEntry): ProjectPreview | undefined {
  let src: string | undefined;
  let alt = '';
  if (entry.data.hero?.src) {
    src = entry.data.hero.src;
    alt = entry.data.hero.alt;
  } else {
    const bodyImg = extractFirstBodyImage(entry.body);
    if (bodyImg) {
      src = bodyImg.src;
      alt = bodyImg.alt || entry.data.title;
    }
  }
  if (!src) return undefined;
  return {
    src,
    alt,
    isSvg: src.toLowerCase().endsWith('.svg'),
  };
}

export function getWebsiteLabel(url: string, locale = 'zh-cn'): string {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host === 'npmjs.com' || host.endsWith('.npmjs.com')) return 'npm';
  } catch {
    // Fall back to localized label when URL parsing fails.
  }
  return locale.toLowerCase().startsWith('en') ? 'Visit' : '访问项目';
}

export function getRepoDisplayPath(repositoryUrl?: string): string | undefined {
  if (!repositoryUrl) return undefined;
  try {
    const url = new URL(repositoryUrl);
    if (url.hostname.toLowerCase().includes('github.com')) {
      const parts = url.pathname.replace(/^\/|\/$/g, '').split('/');
      if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
    }
    return url.hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

export function groupProjects<T extends ProjectMetaEntry>(
  entries: T[],
): { primaryProjects: GroupedProject<T>[]; summary: ProjectsSummary } {
  const knownSlugs = new Set(entries.map((entry) => slugTail(entry.id)));
  const companionsByParent = new Map<string, T[]>();
  const attachedIds = new Set<string>();

  for (const entry of entries) {
    const parentSlug = entry.data.parentProject?.trim();
    const ownSlug = slugTail(entry.id);
    if (parentSlug && parentSlug !== ownSlug && knownSlugs.has(parentSlug)) {
      companionsByParent.set(parentSlug, [...(companionsByParent.get(parentSlug) ?? []), entry]);
      attachedIds.add(entry.id);
    }
  }

  const activityMs = (entry: T) => (entry.data.updatedAt ?? entry.data.publishedAt).valueOf();

  const primaryProjects: GroupedProject<T>[] = entries
    .filter((entry) => !attachedIds.has(entry.id))
    .map((entry) => {
      const companions = [...(companionsByParent.get(slugTail(entry.id)) ?? [])].sort(
        (a, b) => activityMs(b) - activityMs(a),
      );
      const maxMs = Math.max(activityMs(entry), ...companions.map(activityMs));
      return {
        entry,
        companions,
        latestActivityDate: new Date(maxMs),
      };
    })
    .sort(
      (a, b) =>
        b.latestActivityDate.valueOf() - a.latestActivityDate.valueOf() ||
        a.entry.id.localeCompare(b.entry.id),
    );

  const summary: ProjectsSummary = {
    totalProjects: primaryProjects.length,
    active: primaryProjects.filter((item) => item.entry.data.status === 'active').length,
    maintained: primaryProjects.filter((item) => item.entry.data.status === 'maintained').length,
    paused: primaryProjects.filter((item) => item.entry.data.status === 'paused').length,
    archived: primaryProjects.filter((item) => item.entry.data.status === 'archived').length,
    totalEntries: entries.length,
  };

  return { primaryProjects, summary };
}
