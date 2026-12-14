import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { collectContentIssues, frontmatter } from './validate-content.mjs';

const fixtureDir = path.join(import.meta.dirname, 'fixtures');

function assertFields(file, expected) {
  const { data } = frontmatter(path.join(fixtureDir, file));
  assert.equal(data.title, expected.title);
  assert.equal(data.description, expected.description);
  assert.equal(data.locale, expected.locale);
}

describe('content frontmatter line endings', () => {
  it('reads title, description, and locale from an LF file', () => {
    const bytes = fs.readFileSync(path.join(fixtureDir, 'lf-entry.md'));
    assert.equal(bytes.includes(13), false);
    assertFields('lf-entry.md', {
      title: 'LF title',
      description: 'An entry saved with LF line endings.',
      locale: 'en',
    });
  });

  it('reads title, description, and locale from a CRLF file', () => {
    const bytes = fs.readFileSync(path.join(fixtureDir, 'crlf-entry.md'));
    assert.ok(bytes.includes(Buffer.from('\r\n')));
    assert.equal(bytes.toString('utf8').replaceAll('\r\n', '').includes('\n'), false);
    assertFields('crlf-entry.md', {
      title: 'CRLF title',
      description: 'An entry saved with CRLF line endings.',
      locale: 'zh-cn',
    });
  });
});

describe('content validation rules', () => {
  it('validates the repository content without errors', () => {
    const { errors, total } = collectContentIssues(path.resolve(import.meta.dirname, '..'));
    assert.deepEqual(errors, []);
    assert.ok(total > 0);
  });

  it('flags missing project hero assets, invalid statuses, and unknown cross-references', () => {
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fourfold-validate-'));
    try {
      for (const dir of [
        'src/content/writing',
        'src/content/columns',
        'src/content/projects',
        'src/content/research',
        'src/content/photos',
        'src/content/links',
        'public/projects',
      ]) {
        fs.mkdirSync(path.join(tempRoot, dir), { recursive: true });
      }
      fs.writeFileSync(path.join(tempRoot, 'public/projects/valid.svg'), '<svg/>');

      fs.writeFileSync(
        path.join(tempRoot, 'src/content/projects/alpha.md'),
        [
          '---',
          'title: "Alpha"',
          'description: "Project alpha"',
          'locale: en',
          'publishedAt: 2026-01-01',
          'status: invalid-status',
          'hero:',
          '  src: /projects/missing.svg',
          '  alt: Missing asset',
          'relatedResearch: [non-existent-research]',
          'draft: false',
          '---',
          'Body',
        ].join('\n'),
      );

      fs.writeFileSync(
        path.join(tempRoot, 'src/content/research/beta.md'),
        [
          '---',
          'title: "Beta"',
          'description: "Research beta"',
          'locale: en',
          'publishedAt: 2026-01-02',
          'status: bad-research-status',
          'relatedProjects: [non-existent-project]',
          'draft: false',
          '---',
          'Body',
        ].join('\n'),
      );

      const { errors } = collectContentIssues(tempRoot);
      assert.ok(errors.some((e) => e.includes('unsupported project status invalid-status')));
      assert.ok(errors.some((e) => e.includes('project hero asset not found: /projects/missing.svg')));
      assert.ok(errors.some((e) => e.includes('unknown relatedResearch "non-existent-research"')));
      assert.ok(errors.some((e) => e.includes('unsupported research status bad-research-status')));
      assert.ok(errors.some((e) => e.includes('unknown relatedProjects "non-existent-project"')));
    } finally {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  });

  it('accepts valid project hero assets, statuses, and cross-references', () => {
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fourfold-validate-ok-'));
    try {
      for (const dir of [
        'src/content/writing',
        'src/content/columns',
        'src/content/projects',
        'src/content/research',
        'src/content/photos',
        'src/content/links',
        'public/projects',
      ]) {
        fs.mkdirSync(path.join(tempRoot, dir), { recursive: true });
      }
      fs.writeFileSync(path.join(tempRoot, 'public/projects/valid.svg'), '<svg/>');

      fs.writeFileSync(
        path.join(tempRoot, 'src/content/projects/alpha.md'),
        [
          '---',
          'title: "Alpha"',
          'description: "Project alpha"',
          'locale: en',
          'publishedAt: 2026-01-01',
          'status: active',
          'hero:',
          '  src: /projects/valid.svg',
          '  alt: Valid asset',
          'relatedResearch: [beta]',
          'draft: false',
          '---',
          'Body',
        ].join('\n'),
      );

      fs.writeFileSync(
        path.join(tempRoot, 'src/content/research/beta.md'),
        [
          '---',
          'title: "Beta"',
          'description: "Research beta"',
          'locale: en',
          'publishedAt: 2026-01-02',
          'status: working-paper',
          'relatedProjects: [alpha]',
          'draft: false',
          '---',
          'Body',
        ].join('\n'),
      );

      const { errors } = collectContentIssues(tempRoot);
      assert.deepEqual(errors, []);
    } finally {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  });

  it('validates parentProject references and cross-collection tag slug collisions', () => {
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fourfold-validate-parent-tags-'));
    try {
      for (const dir of [
        'src/content/writing',
        'src/content/columns',
        'src/content/projects',
        'src/content/research',
        'src/content/photos',
        'src/content/links',
      ]) {
        fs.mkdirSync(path.join(tempRoot, dir), { recursive: true });
      }

      fs.writeFileSync(
        path.join(tempRoot, 'src/content/writing/post.md'),
        [
          '---',
          'title: "Post"',
          'description: "Writing entry"',
          'locale: en',
          'publishedAt: 2026-01-01',
          'tags: ["Static Site"]',
          'draft: false',
          '---',
          'Body',
        ].join('\n'),
      );

      fs.writeFileSync(
        path.join(tempRoot, 'src/content/projects/parent.md'),
        [
          '---',
          'title: "Parent"',
          'description: "Parent project"',
          'locale: en',
          'publishedAt: 2026-01-01',
          'status: active',
          'draft: false',
          '---',
          'Body',
        ].join('\n'),
      );

      fs.writeFileSync(
        path.join(tempRoot, 'src/content/projects/child-valid.md'),
        [
          '---',
          'title: "Child Valid"',
          'description: "Valid child project"',
          'locale: en',
          'publishedAt: 2026-01-02',
          'status: active',
          'parentProject: parent',
          'tags: ["static-site"]',
          'draft: false',
          '---',
          'Body',
        ].join('\n'),
      );

      fs.writeFileSync(
        path.join(tempRoot, 'src/content/projects/child-self.md'),
        [
          '---',
          'title: "Child Self"',
          'description: "Self-referencing project"',
          'locale: en',
          'publishedAt: 2026-01-03',
          'status: active',
          'parentProject: child-self',
          'draft: false',
          '---',
          'Body',
        ].join('\n'),
      );

      fs.writeFileSync(
        path.join(tempRoot, 'src/content/projects/child-unknown.md'),
        [
          '---',
          'title: "Child Unknown"',
          'description: "Unknown parent project"',
          'locale: en',
          'publishedAt: 2026-01-04',
          'status: active',
          'parentProject: missing-parent',
          'draft: false',
          '---',
          'Body',
        ].join('\n'),
      );

      const { errors } = collectContentIssues(tempRoot);
      assert.equal(errors.some((e) => e.includes('child-valid.md') && e.includes('parentProject')), false);
      assert.ok(errors.some((e) => e.includes('child-self.md: parentProject cannot reference itself')));
      assert.ok(errors.some((e) => e.includes('child-unknown.md: unknown parentProject "missing-parent"')));
      assert.ok(
        errors.some((e) => e.includes('tags "Static Site" and "static-site" share slug static-site')),
      );
    } finally {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  });
});


