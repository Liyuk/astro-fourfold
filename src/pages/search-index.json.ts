import {
  formatIsoDate,
  getPublishedCollection,
  getPublishedWriting,
  lastUpdatedDate,
  projectPath,
  researchPath,
  writingPath,
} from '../lib/content';

export const prerender = true;

export type SearchItemType = '写作' | '项目' | '研究';

export interface SearchIndexItem {
  id: string;
  type: SearchItemType;
  title: string;
  description: string;
  tags: string[];
  date: string;
  url: string;
  text: string;
}

export async function GET() {
  const [writing, projects, research] = await Promise.all([
    getPublishedWriting(),
    getPublishedCollection('projects'),
    getPublishedCollection('research'),
  ]);

  const combined = [
    ...writing.map((entry) => ({
      sortMs: lastUpdatedDate(entry).valueOf(),
      item: {
        id: entry.id,
        type: '写作' as const,
        title: entry.data.title,
        description: entry.data.description,
        tags: entry.data.tags ?? [],
        date: formatIsoDate(lastUpdatedDate(entry)),
        url: writingPath(entry),
        text: entry.body ?? '',
      },
    })),
    ...projects.map((entry) => ({
      sortMs: lastUpdatedDate(entry).valueOf(),
      item: {
        id: entry.id,
        type: '项目' as const,
        title: entry.data.title,
        description: entry.data.description,
        tags: entry.data.tags ?? [],
        date: formatIsoDate(lastUpdatedDate(entry)),
        url: projectPath(entry),
        text: entry.body ?? '',
      },
    })),
    ...research.map((entry) => ({
      sortMs: lastUpdatedDate(entry).valueOf(),
      item: {
        id: entry.id,
        type: '研究' as const,
        title: entry.data.title,
        description: entry.data.description,
        tags: entry.data.tags ?? [],
        date: formatIsoDate(lastUpdatedDate(entry)),
        url: researchPath(entry),
        text: entry.body ?? '',
      },
    })),
  ].sort((a, b) => b.sortMs - a.sortMs || a.item.id.localeCompare(b.item.id));

  const payload: SearchIndexItem[] = combined.map(({ item }) => item);

  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
