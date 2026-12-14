import { site } from '../data/site';
import {
  byDate,
  columnPath,
  formatIsoDate,
  getPublishedCollection,
  getPublishedWriting,
  lastUpdatedDate,
  photoPath,
  projectPath,
  researchPath,
  writingPath,
} from '../lib/content';
import { formatVersionLabel } from '../lib/research-meta';
import { absoluteUrl } from '../lib/urls';

export const prerender = true;

const basePrefix = import.meta.env.BASE_URL.replace(/\/$/, '');

function absoluteEntryUrl(entryPath: string): string {
  const withoutBase =
    basePrefix && entryPath.startsWith(basePrefix)
      ? entryPath.slice(basePrefix.length) || '/'
      : entryPath;
  return absoluteUrl(withoutBase);
}

export async function GET() {
  const [writing, columns, projects, research, photos] = await Promise.all([
    getPublishedWriting(),
    getPublishedCollection('columns'),
    getPublishedCollection('projects'),
    getPublishedCollection('research'),
    getPublishedCollection('photos'),
  ]);

  const sortedColumns = [...columns].sort((a, b) => a.data.order - b.data.order);
  const sortedProjects = byDate(projects);
  const sortedResearch = byDate(research);
  const sortedPhotos = [...photos].sort((a, b) => a.data.order - b.data.order);

  const lines: string[] = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `- Author: ${site.author.name}`,
    `- Home: ${absoluteUrl('/')}`,
    `- RSS: ${absoluteUrl('/rss.xml')}`,
    `- Search Index: ${absoluteUrl('/search-index.json')}`,
    `- License: ${site.license.name} (${site.license.url})`,
    '',
    '## Main Sections',
    '',
    `- [Start Here](${absoluteUrl('/start/')}): Guided reading paths across all collections`,
    `- [Writing](${absoluteUrl('/writing/')}): ${writing.length} published essays`,
    `- [Columns](${absoluteUrl('/columns/')}): ${sortedColumns.length} curated reading series`,
    `- [Projects](${absoluteUrl('/projects/')}): ${sortedProjects.length} documented projects`,
    `- [Research](${absoluteUrl('/research/')}): ${sortedResearch.length} versioned research notes`,
    `- [Photos](${absoluteUrl('/photos/')}): ${sortedPhotos.length} curated photo essays`,
    `- [Tags](${absoluteUrl('/tags/')}): Topic index across writing, projects, and research`,
    `- [Search](${absoluteUrl('/search/')}): Client-side static search`,
    `- [About](${absoluteUrl('/about/')}): Site colophon and public boundaries`,
    `- [Links](${absoluteUrl('/links/')}): Curated external references`,
    '',
    '## Columns',
    '',
    ...sortedColumns.map(
      (entry) =>
        `- [${entry.data.title}](${absoluteEntryUrl(columnPath(entry))}): ${entry.data.description}`,
    ),
    '',
    '## Writing',
    '',
    ...writing.map(
      (entry) =>
        `- [${entry.data.title}](${absoluteEntryUrl(writingPath(entry))}) (${formatIsoDate(lastUpdatedDate(entry))}): ${entry.data.description}`,
    ),
    '',
    '## Projects',
    '',
    ...sortedProjects.map(
      (entry) =>
        `- [${entry.data.title}](${absoluteEntryUrl(projectPath(entry))}) [${entry.data.status}]: ${entry.data.description}`,
    ),
    '',
    '## Research',
    '',
    ...sortedResearch.map(
      (entry) =>
        `- [${entry.data.title}](${absoluteEntryUrl(researchPath(entry))}) (${formatVersionLabel(entry.data.version)}, ${formatIsoDate(lastUpdatedDate(entry))}): ${entry.data.description}`,
    ),
    '',
    '## Photos',
    '',
    ...sortedPhotos.map(
      (entry) =>
        `- [${entry.data.title}](${absoluteEntryUrl(photoPath(entry))}): ${entry.data.description}`,
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
