import { site } from '../data/site';

export const prerender = true;

export function GET() {
  const siteBase = site.url.replace(/\/$/, '');
  return new Response(
    `User-agent: *\nAllow: /\nSitemap: ${siteBase}/sitemap-index.xml\n`,
    {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    },
  );
}
