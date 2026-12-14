import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';
import { site } from '../data/site';
import { readingMinutes } from './reading-time';
import { sitePath } from './urls';

export type Writing = CollectionEntry<'writing'>;

export async function getPublishedWriting(locale = site.locale) {
  const entries = await getCollection('writing', ({ data }) => !data.draft && data.locale === locale);
  return entries.sort((a, b) => {
    const aDate = a.data.updatedAt ?? a.data.publishedAt;
    const bDate = b.data.updatedAt ?? b.data.publishedAt;
    return bDate.valueOf() - aDate.valueOf();
  });
}

export async function getPublishedCollection<T extends CollectionKey>(
  name: T,
  locale = site.locale,
): Promise<CollectionEntry<T>[]> {
  return getCollection(name, ({ data }) => !data.draft && data.locale === locale) as Promise<CollectionEntry<T>[]>;
}

export function byDate<T extends { data: { publishedAt: Date; updatedAt?: Date } }>(entries: T[]) {
  return [...entries].sort((a, b) => {
    const aDate = a.data.updatedAt ?? a.data.publishedAt;
    const bDate = b.data.updatedAt ?? b.data.publishedAt;
    return bDate.valueOf() - aDate.valueOf();
  });
}

export function lastUpdatedDate(entry: { data: { publishedAt: Date; updatedAt?: Date } }): Date {
  return entry.data.updatedAt ?? entry.data.publishedAt;
}

export function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(date: Date, locale = 'zh-cn'): string {
  return date.toLocaleDateString(locale === 'en' ? 'en-US' : 'zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'UTC',
  });
}

export function slugFromId(id: string) {
  return id.replace(/^.*\//, '').replace(/\.(md|mdx)$/, '');
}

export function writingPath(entry: Writing) {
  const date = entry.data.publishedAt;
  return sitePath(`/writing/${date.getUTCFullYear()}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${slugFromId(entry.id)}/`);
}

export function yearOf(entry: Writing) {
  return entry.data.publishedAt.getUTCFullYear();
}

export function writingMinutes(entry: Writing): number {
  return entry.data.minutes ?? readingMinutes(entry.body, entry.data.locale);
}

export function getTags(entries: Writing[], threshold = site.tagIndexThreshold) {
  const counts = new Map<string, number>();
  for (const entry of entries) for (const tag of entry.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts.entries()]
    .filter(([, count]) => count >= threshold)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function getAllPublishedTags(
  entries: Array<{ data: { tags?: string[] } }>,
  threshold = site.tagIndexThreshold,
) {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    for (const tag of entry.data.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= threshold)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function getRelatedWriting(entries: Writing[], current: Writing, limit = 3): Writing[] {
  const currentTags = new Set(current.data.tags);
  return entries
    .filter((item) => item.id !== current.id)
    .map((item) => {
      const sharedTags = item.data.tags.filter((tag) => currentTags.has(tag)).length;
      const sameColumn = Boolean(current.data.column && item.data.column === current.data.column);
      const score = sharedTags * 2 + (sameColumn ? 1 : 0);
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || lastUpdatedDate(b.item).valueOf() - lastUpdatedDate(a.item).valueOf())
    .slice(0, limit)
    .map(({ item }) => item);
}

export function groupWritingByYearMonth(entries: Writing[]) {
  const buckets = new Map<string, { year: number; month: number; entries: Writing[] }>();
  for (const entry of entries) {
    const year = entry.data.publishedAt.getUTCFullYear();
    const month = entry.data.publishedAt.getUTCMonth() + 1;
    const key = `${year}-${month}`;
    const existing = buckets.get(key);
    if (existing) existing.entries.push(entry);
    else buckets.set(key, { year, month, entries: [entry] });
  }
  return [...buckets.values()].sort((a, b) => b.year - a.year || b.month - a.month);
}

export function tagSlug(tag: string) {
  return tag.toLowerCase().trim().replace(/[\\/?#%]+/g, '-').replace(/\s+/g, '-');
}

export function columnSlug(entry: CollectionEntry<'columns'>) {
  return entry.data.slug || slugFromId(entry.id);
}

export function columnPath(entry: CollectionEntry<'columns'>) { return sitePath(`/columns/${columnSlug(entry)}/`); }
export function projectPath(entry: CollectionEntry<'projects'>) {
  const date = entry.data.publishedAt;
  return sitePath(`/projects/${date.getUTCFullYear()}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${slugFromId(entry.id)}/`);
}
export function researchPath(entry: CollectionEntry<'research'>) {
  const date = entry.data.publishedAt;
  return sitePath(`/research/${date.getUTCFullYear()}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${slugFromId(entry.id)}/`);
}
export function photoPath(entry: CollectionEntry<'photos'>) { return sitePath(`/photos/${entry.data.slug}/`); }
export function linkSlug(entry: CollectionEntry<'links'>) { return slugFromId(entry.id); }

export function excerpt(text: string, length = 180) {
  const clean = text.replace(/[#*_>`\[\]()]/g, '').replace(/\s+/g, ' ').trim();
  return clean.length > length ? `${clean.slice(0, length).trim()}…` : clean;
}
