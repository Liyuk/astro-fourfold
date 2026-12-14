import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readingMinutes } from '../src/lib/reading-time.ts';
import {
  getProjectPreview,
  getRepoDisplayPath,
  groupProjects,
} from '../src/lib/project-meta.ts';
import {
  buildBibtexCitation,
  buildPlainCitation,
  formatVersionLabel,
  getResearchTrack,
} from '../src/lib/research-meta.ts';
import { normalizeFavorites } from '../src/lib/favorites.ts';
import { normalizeReadPath, parseReadList } from '../src/lib/read-state.ts';
import { isValidPalette, THEME_COLORS } from '../src/lib/theme.ts';

describe('readingMinutes', () => {
  it('returns at least 1 minute for empty or short content', () => {
    assert.equal(readingMinutes(undefined, 'zh-cn'), 1);
    assert.equal(readingMinutes('', 'en'), 1);
    assert.equal(readingMinutes('短句。', 'zh-cn'), 1);
    assert.equal(readingMinutes('Short note.', 'en'), 1);
  });

  it('counts Han characters and Latin words for Chinese locales', () => {
    const exactOne = '字'.repeat(400);
    const overOne = '字'.repeat(401);
    const mixed = `${'字'.repeat(390)} ${Array(11).fill('word').join(' ')}`;

    assert.equal(readingMinutes(exactOne, 'zh-cn'), 1);
    assert.equal(readingMinutes(overOne, 'zh-cn'), 2);
    assert.equal(readingMinutes(mixed, 'zh-cn'), 2);
  });

  it('counts words for English locales', () => {
    const exactOne = Array(400).fill('word').join(' ');
    const overOne = Array(401).fill('word').join(' ');

    assert.equal(readingMinutes(exactOne, 'en'), 1);
    assert.equal(readingMinutes(overOne, 'en'), 2);
  });
});

describe('project-meta helpers', () => {
  it('groups companion projects under primary entries and computes summary', () => {
    const entries = [
      {
        id: 'alpha.md',
        data: {
          title: 'Alpha',
          description: 'Primary project',
          publishedAt: new Date('2025-01-01T00:00:00Z'),
          status: 'active',
          type: 'theme',
        },
      },
      {
        id: 'alpha-companion.md',
        data: {
          title: 'Alpha Companion',
          description: 'Companion tool',
          publishedAt: new Date('2026-05-01T00:00:00Z'),
          status: 'maintained',
          type: 'tool',
          parentProject: 'alpha',
        },
      },
      {
        id: 'beta.md',
        data: {
          title: 'Beta',
          description: 'Standalone maintained',
          publishedAt: new Date('2026-02-01T00:00:00Z'),
          updatedAt: new Date('2026-03-01T00:00:00Z'),
          status: 'maintained',
          type: 'tool',
          parentProject: 'unknown-parent',
        },
      },
      {
        id: 'gamma.md',
        data: {
          title: 'Gamma',
          description: 'Paused experiment',
          publishedAt: new Date('2024-04-01T00:00:00Z'),
          status: 'paused',
          type: 'experiment',
          parentProject: 'gamma',
        },
      },
      {
        id: 'delta.md',
        data: {
          title: 'Delta',
          description: 'Archived site',
          publishedAt: new Date('2023-06-01T00:00:00Z'),
          status: 'archived',
          type: 'archive',
        },
      },
    ];

    const { primaryProjects, summary } = groupProjects(entries);

    assert.deepEqual(
      primaryProjects.map((item) => item.entry.id),
      ['alpha.md', 'beta.md', 'gamma.md', 'delta.md'],
    );
    assert.equal(primaryProjects[0].companions.length, 1);
    assert.equal(primaryProjects[0].companions[0].id, 'alpha-companion.md');
    assert.equal(
      primaryProjects[0].latestActivityDate.toISOString(),
      '2026-05-01T00:00:00.000Z',
    );
    assert.deepEqual(summary, {
      totalProjects: 4,
      active: 1,
      maintained: 1,
      paused: 1,
      archived: 1,
      totalEntries: 5,
    });
  });

  it('resolves hero and body image previews cleanly', () => {
    const heroEntry = {
      id: 'hero.md',
      body: '![Body](/photos/fallback.png)',
      data: {
        title: 'Hero Project',
        description: 'Has hero',
        publishedAt: new Date('2026-01-01T00:00:00Z'),
        status: 'active',
        type: 'theme',
        hero: { src: '/projects/fourfold-preview.svg', alt: 'Schematic preview' },
      },
    };
    assert.deepEqual(getProjectPreview(heroEntry), {
      src: '/projects/fourfold-preview.svg',
      alt: 'Schematic preview',
      isSvg: true,
    });

    const bodyEntry = {
      id: 'body.md',
      body: 'Intro\n\n![](/images/screenshot.png "title")',
      data: {
        title: 'Body Image Project',
        description: 'Uses body image',
        publishedAt: new Date('2026-01-01T00:00:00Z'),
        status: 'maintained',
        type: 'tool',
      },
    };
    assert.deepEqual(getProjectPreview(bodyEntry), {
      src: '/images/screenshot.png',
      alt: 'Body Image Project',
      isSvg: false,
    });

    const noPreviewEntry = {
      id: 'plain.md',
      body: 'Text only without images.',
      data: {
        title: 'Monogram Project',
        description: 'No images',
        publishedAt: new Date('2026-01-01T00:00:00Z'),
        status: 'paused',
        type: 'experiment',
      },
    };
    assert.equal(getProjectPreview(noPreviewEntry), undefined);
  });

  it('formats repository display paths for GitHub and other hosts', () => {
    assert.equal(
      getRepoDisplayPath('https://github.com/example-org/sample-repo/'),
      'example-org/sample-repo',
    );
    assert.equal(
      getRepoDisplayPath('https://www.codeberg.org/author/notes'),
      'codeberg.org',
    );
    assert.equal(getRepoDisplayPath(undefined), undefined);
    assert.equal(getRepoDisplayPath('not-a-url'), undefined);
  });
});

describe('research-meta helpers', () => {
  it('resolves research track and version labels', () => {
    const withTrack = {
      id: 'a.md',
      data: {
        title: 'A',
        description: 'D',
        publishedAt: new Date('2026-01-01T00:00:00Z'),
        kind: 'preprint',
        track: '  检索与索引  ',
        version: '0.3',
      },
    };
    const withKindOnly = {
      id: 'b.md',
      data: {
        title: 'B',
        description: 'D',
        publishedAt: new Date('2026-01-01T00:00:00Z'),
        kind: 'memo',
        track: '   ',
        version: 'v1.2',
      },
    };
    const fallbackKind = {
      id: 'c.md',
      data: {
        title: 'C',
        description: 'D',
        publishedAt: new Date('2026-01-01T00:00:00Z'),
        kind: '',
        version: 'draft',
      },
    };

    assert.equal(getResearchTrack(withTrack), '检索与索引');
    assert.equal(getResearchTrack(withKindOnly), 'memo');
    assert.equal(getResearchTrack(fallbackKind), 'note');

    assert.equal(formatVersionLabel('0.3'), 'v0.3');
    assert.equal(formatVersionLabel('v1.2'), 'v1.2');
    assert.equal(formatVersionLabel('draft'), 'draft');
  });

  it('builds plain and BibTeX citations without personal author leaks', () => {
    const entry = {
      id: 'small-search-index.md',
      data: {
        title: 'Static Index {Notes}',
        description: 'Sample research note',
        publishedAt: new Date('2026-05-06T00:00:00Z'),
        updatedAt: new Date('2026-06-10T00:00:00Z'),
        kind: 'preprint',
        status: 'in-progress',
        version: '0.3',
      },
    };
    const siteMeta = {
      name: 'A Quiet Publication',
      authorName: 'Site Author',
    };
    const canonical = 'https://example.org/research/2026/05/small-search-index/';

    const zhCitation = buildPlainCitation(entry, canonical, siteMeta, 'zh-cn');
    assert.ok(zhCitation.includes('Site Author (2026). Static Index {Notes}（v0.3，进行中）。A Quiet Publication。'));
    assert.ok(zhCitation.includes(canonical));
    assert.equal(/liyuk/i.test(zhCitation), false);

    const enCitation = buildPlainCitation(entry, canonical, siteMeta, 'en');
    assert.ok(enCitation.includes('Site Author (2026). Static Index {Notes} (v0.3, In progress). A Quiet Publication.'));
    assert.equal(/liyuk/i.test(enCitation), false);

    const bibtex = buildBibtexCitation(entry, canonical, siteMeta);
    assert.ok(bibtex.startsWith('@misc{siteauthor2026smallsearchindex,'));
    assert.ok(bibtex.includes('author       = {Site Author},'));
    assert.ok(bibtex.includes('title        = {{Static Index \\{Notes\\}}},'));
    assert.ok(bibtex.includes('year         = {2026},'));
    assert.ok(bibtex.includes(`howpublished = {\\url{${canonical}}},`));
    assert.ok(bibtex.includes('note         = {v0.3, in-progress, 2026-06-10}'));
    assert.equal(/liyuk/i.test(bibtex), false);
  });
});

describe('favorites normalization', () => {
  it('normalizes legacy strings, objects, and deduplicates by path', () => {
    assert.deepEqual(normalizeFavorites(null), []);
    assert.deepEqual(normalizeFavorites('invalid'), []);

    const normalized = normalizeFavorites([
      ' /writing/2024/10/longform-reading/ ',
      '/writing/2024/10/longform-reading/',
      'relative/path',
      42,
      {
        path: ' /research/2026/05/small-search-index/ ',
        title: '  Small Search Index  ',
        type: ' research ',
        date: ' 2026-05-06 ',
      },
      {
        path: '/research/2026/05/small-search-index/',
        title: 'Duplicate Should Be Ignored',
      },
      {
        path: '/projects/fourfold-starter/',
        title: '   ',
        type: '',
      },
      {
        path: 'not-rooted',
        title: 'Invalid Path',
      },
    ]);

    assert.deepEqual(normalized, [
      {
        path: '/writing/2024/10/longform-reading/',
        title: '/writing/2024/10/longform-reading/',
      },
      {
        path: '/research/2026/05/small-search-index/',
        title: 'Small Search Index',
        type: 'research',
        date: '2026-05-06',
      },
      {
        path: '/projects/fourfold-starter/',
        title: '/projects/fourfold-starter/',
      },
    ]);
  });
});

describe('read-state helpers', () => {
  it('normalizes paths and strips origin, query, and hash', () => {
    assert.equal(normalizeReadPath(''), '/');
    assert.equal(normalizeReadPath('writing/post'), '/writing/post/');
    assert.equal(normalizeReadPath('/writing/post?ref=home#sec-1'), '/writing/post/');
    assert.equal(
      normalizeReadPath('https://example.org/research/2026/05/note#top'),
      '/research/2026/05/note/',
    );
  });

  it('parses serialized read lists safely', () => {
    assert.deepEqual(parseReadList(null), []);
    assert.deepEqual(parseReadList('not-json'), []);
    assert.deepEqual(parseReadList('{"a":1}'), []);
    assert.deepEqual(
      parseReadList(JSON.stringify(['/writing/a', '  ', 123, 'https://example.org/writing/b?q=1'])),
      ['/writing/a/', '/writing/b/'],
    );
  });
});

describe('theme helpers', () => {
  it('validates palette names and exposes light/dark theme colors', () => {
    assert.equal(isValidPalette('editorial'), true);
    assert.equal(isValidPalette('classic'), true);
    assert.equal(isValidPalette('minimal'), false);
    assert.equal(isValidPalette(''), false);
    assert.equal(isValidPalette(null), false);
    assert.equal(isValidPalette(undefined), false);

    assert.deepEqual(THEME_COLORS, {
      editorial: { light: '#f8f9f8', dark: '#121614' },
      classic: { light: '#f6f5f0', dark: '#1b1b19' },
    });
  });
});
