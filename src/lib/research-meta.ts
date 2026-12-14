export type ResearchStatus = 'working-paper' | 'in-progress' | 'published';

export interface ResearchMetaEntry {
  id: string;
  body?: string;
  data: {
    title: string;
    description: string;
    publishedAt: Date;
    updatedAt?: Date;
    kind: string;
    status?: ResearchStatus;
    track?: string;
    version: string;
    tags?: string[];
    relatedProjects?: string[];
    citationUrls?: string[];
    paperUrl?: string;
    codeUrl?: string;
  };
}

export interface ResearchSiteMeta {
  name: string;
  authorName: string;
}

function slugTail(id: string): string {
  return id.replace(/^.*\//, '').replace(/\.(md|mdx)$/, '');
}

function isoDateUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getResearchTrack(entry: ResearchMetaEntry): string {
  const track = entry.data.track?.trim();
  if (track) return track;
  const kind = entry.data.kind?.trim();
  return kind || 'note';
}

export function formatVersionLabel(version: string): string {
  const trimmed = version.trim();
  return /^\d/.test(trimmed) ? `v${trimmed}` : trimmed;
}

export function getResearchSignals(entry: ResearchMetaEntry): {
  citationCount: number;
  hasCode: boolean;
  hasPaper: boolean;
  hasTablesOrCode: boolean;
} {
  const body = entry.body ?? '';
  return {
    citationCount: entry.data.citationUrls?.length ?? 0,
    hasCode: Boolean(entry.data.codeUrl?.trim()),
    hasPaper: Boolean(entry.data.paperUrl?.trim()),
    hasTablesOrCode: /```/.test(body) || /^\|.+\|$/m.test(body),
  };
}

function escapeBibtex(text: string): string {
  return text.replace(/([{}])/g, '\\$1');
}

export function buildPlainCitation(
  entry: ResearchMetaEntry,
  canonicalUrl: string,
  siteMeta: ResearchSiteMeta,
  locale = 'zh-cn',
): string {
  const date = entry.data.updatedAt ?? entry.data.publishedAt;
  const year = date.getUTCFullYear();
  const versionLabel = formatVersionLabel(entry.data.version);
  const status = entry.data.status ?? 'working-paper';
  const author = siteMeta.authorName || 'Author';
  const publication = siteMeta.name || 'Publication';

  if (locale.toLowerCase().startsWith('en')) {
    const statusMap: Record<ResearchStatus, string> = {
      'working-paper': 'Working paper',
      'in-progress': 'In progress',
      published: 'Published',
    };
    return `${author} (${year}). ${entry.data.title} (${versionLabel}, ${statusMap[status]}). ${publication}. ${canonicalUrl}`;
  }

  const statusMap: Record<ResearchStatus, string> = {
    'working-paper': '工作稿',
    'in-progress': '进行中',
    published: '已定稿',
  };
  return `${author} (${year}). ${entry.data.title}（${versionLabel}，${statusMap[status]}）。${publication}。${canonicalUrl}`;
}

export function buildBibtexCitation(
  entry: ResearchMetaEntry,
  canonicalUrl: string,
  siteMeta: ResearchSiteMeta,
): string {
  const date = entry.data.updatedAt ?? entry.data.publishedAt;
  const year = date.getUTCFullYear();
  const author = siteMeta.authorName || 'Author';
  const authorSlug = author.toLowerCase().replace(/[^a-z0-9]/g, '') || 'author';
  const entryTail = slugTail(entry.id).replace(/[^a-zA-Z0-9]/g, '') || 'note';
  const key = `${authorSlug}${year}${entryTail}`;
  const versionLabel = formatVersionLabel(entry.data.version);
  const status = entry.data.status ?? 'working-paper';

  return [
    `@misc{${key},`,
    `  author       = {${escapeBibtex(author)}},`,
    `  title        = {{${escapeBibtex(entry.data.title)}}},`,
    `  year         = {${year}},`,
    `  howpublished = {\\url{${canonicalUrl}}},`,
    `  note         = {${escapeBibtex(`${versionLabel}, ${status}, ${isoDateUtc(date)}`)}}`,
    `}`,
  ].join('\n');
}
