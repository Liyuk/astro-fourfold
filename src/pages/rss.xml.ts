import rss from '@astrojs/rss';
import { getPublishedWriting, writingPath } from '../lib/content';
import { site } from '../data/site';

export const prerender = true;

export async function GET() {
  const entries = await getPublishedWriting();
  return rss({
    title: site.title,
    description: site.description,
    site: site.url,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.publishedAt,
      link: writingPath(entry),
    })),
  });
}
