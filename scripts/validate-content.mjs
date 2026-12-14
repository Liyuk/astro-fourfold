import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';

const root = process.cwd();

function filesIn(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? filesIn(target) : /\.(md|mdx)$/.test(entry.name) ? [target] : [];
  });
}

export function frontmatter(file) {
  // Windows editors write CRLF. Normalize before matching so the LF delimiter regex still works.
  const source = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const match = source.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return { data: {}, frontmatter: '', body: source };
  return { data: parse(match[1]) ?? {}, frontmatter: match[1], body: source.slice(match[0].length) };
}

function isDraft(entry) {
  return entry.data.draft === true || entry.data.draft === 'true';
}

function entrySlug(entry) {
  return path.basename(entry.file).replace(/\.(md|mdx)$/, '');
}

export function collectContentIssues(targetRoot = root) {
  const targetContentRoot = path.join(targetRoot, 'src', 'content');
  const targetPublicRoot = path.join(targetRoot, 'public');
  const errors = [];
  const warnings = [];
  const collections = ['writing', 'columns', 'projects', 'research', 'photos', 'links'];
  const entries = new Map();
  const projectStatuses = new Set(['active', 'maintained', 'paused', 'archived']);
  const researchStatuses = new Set(['working-paper', 'in-progress', 'published']);

  for (const collection of collections) {
    const directory = path.join(targetContentRoot, collection);
    const current = filesIn(directory).map((file) => ({ collection, file, ...frontmatter(file) }));
    entries.set(collection, current);
    for (const entry of current) {
      const rel = path.relative(targetRoot, entry.file);
      for (const required of ['title', 'description', 'locale']) {
        if (!entry.data[required]) errors.push(`${rel}: missing ${required}`);
      }
      if (entry.data.locale && !['zh-cn', 'en'].includes(entry.data.locale)) {
        errors.push(`${rel}: unsupported locale ${entry.data.locale}`);
      }
      if (collection === 'projects' && entry.data.status !== undefined && !projectStatuses.has(entry.data.status)) {
        errors.push(`${rel}: unsupported project status ${entry.data.status}`);
      }
      if (collection === 'research' && entry.data.status !== undefined && !researchStatuses.has(entry.data.status)) {
        errors.push(`${rel}: unsupported research status ${entry.data.status}`);
      }
      if (isDraft(entry)) continue;
      if (['writing', 'projects', 'research'].includes(collection) && !entry.data.publishedAt) {
        errors.push(`${rel}: missing publishedAt`);
      }
      if (collection === 'links' && !/^https?:\/\//.test(entry.data.url ?? '')) {
        errors.push(`${rel}: url must use http(s)`);
      }
      if (collection === 'projects') {
        const heroSrc = entry.data.hero?.src;
        if (typeof heroSrc === 'string' && heroSrc.startsWith('/') && !fs.existsSync(path.join(targetPublicRoot, heroSrc.slice(1)))) {
          errors.push(`${rel}: project hero asset not found: ${heroSrc}`);
        }
      }
      if (collection === 'photos') {
        const assets = [entry.data.cover, ...(Array.isArray(entry.data.photos) ? entry.data.photos.map((photo) => photo?.src) : [])].filter(Boolean);
        for (const asset of assets) {
          if (typeof asset === 'string' && asset.startsWith('/') && !fs.existsSync(path.join(targetPublicRoot, asset.slice(1)))) {
            warnings.push(`${rel}: photo asset not found: ${asset}`);
          }
        }
      }
    }
  }

  const translationKeys = new Set();
  for (const [collection, current] of entries) {
    for (const entry of current) {
      const key = entry.data.translationKey;
      if (!key || isDraft(entry)) continue;
      const identity = `${collection}:${entry.data.locale}:${key}`;
      if (translationKeys.has(identity)) errors.push(`${path.relative(targetRoot, entry.file)}: duplicate ${identity}`);
      translationKeys.add(identity);
    }
  }

  const columns = new Set(entries.get('columns').filter((entry) => !isDraft(entry)).map((entry) => entry.data.title));
  for (const entry of entries.get('writing')) {
    if (isDraft(entry) || !entry.data.column) continue;
    if (!columns.has(entry.data.column)) errors.push(`${path.relative(targetRoot, entry.file)}: unknown column "${entry.data.column}"`);
  }

  const researchSlugs = new Set(entries.get('research').filter((entry) => !isDraft(entry)).map((entry) => entrySlug(entry)));
  for (const entry of entries.get('projects')) {
    if (isDraft(entry) || !Array.isArray(entry.data.relatedResearch)) continue;
    for (const slug of entry.data.relatedResearch) {
      if (typeof slug !== 'string' || !researchSlugs.has(slug)) {
        errors.push(`${path.relative(targetRoot, entry.file)}: unknown relatedResearch "${slug}"`);
      }
    }
  }

  const projectSlugs = new Set(entries.get('projects').filter((entry) => !isDraft(entry)).map((entry) => entrySlug(entry)));
  for (const entry of entries.get('projects')) {
    if (isDraft(entry)) continue;
    const parent = entry.data.parentProject;
    if (parent === undefined || parent === '') continue;
    const rel = path.relative(targetRoot, entry.file);
    if (parent === entrySlug(entry)) {
      errors.push(`${rel}: parentProject cannot reference itself`);
    } else if (typeof parent !== 'string' || !projectSlugs.has(parent)) {
      errors.push(`${rel}: unknown parentProject "${parent}"`);
    }
  }
  for (const entry of entries.get('research')) {
    if (isDraft(entry) || !Array.isArray(entry.data.relatedProjects)) continue;
    for (const slug of entry.data.relatedProjects) {
      if (typeof slug !== 'string' || !projectSlugs.has(slug)) {
        errors.push(`${path.relative(targetRoot, entry.file)}: unknown relatedProjects "${slug}"`);
      }
    }
  }

  const paths = new Set();
  function addPath(entry, url) {
    if (paths.has(url)) errors.push(`${path.relative(targetRoot, entry.file)}: duplicate public path ${url}`);
    paths.add(url);
  }
  function datePath(entry, collection) {
    const date = new Date(entry.data.publishedAt);
    return `/${collection}/${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${entrySlug(entry)}/`;
  }
  for (const collection of ['writing', 'projects', 'research']) {
    for (const entry of entries.get(collection)) {
      if (!isDraft(entry) && entry.data.publishedAt) addPath(entry, datePath(entry, collection));
    }
  }
  for (const entry of entries.get('columns')) {
    if (!isDraft(entry)) addPath(entry, `/columns/${entry.data.slug || entrySlug(entry)}/`);
  }
  for (const entry of entries.get('photos')) {
    if (isDraft(entry)) continue;
    if (!entry.data.slug) errors.push(`${path.relative(targetRoot, entry.file)}: missing slug`);
    else addPath(entry, `/photos/${entry.data.slug}/`);
  }

  const tagPaths = new Map();
  const tagSlug = (tag) => tag.toLowerCase().trim().replace(/[\\/?#%]+/g, '-').replace(/\s+/g, '-');
  for (const collection of ['writing', 'projects', 'research']) {
    for (const entry of entries.get(collection)) {
      if (isDraft(entry)) continue;
      const tags = Array.isArray(entry.data.tags) ? entry.data.tags : [];
      for (const tag of tags) {
        if (typeof tag !== 'string') continue;
        const slug = tagSlug(tag);
        const previous = tagPaths.get(slug);
        if (previous && previous !== tag) {
          errors.push(`${path.relative(targetRoot, entry.file)}: tags "${previous}" and "${tag}" share slug ${slug}`);
        }
        tagPaths.set(slug, tag);
      }
    }
  }

  const total = [...entries.values()].reduce((count, items) => count + items.length, 0);
  return { errors, warnings, total };
}

function validateContent() {
  const { errors, warnings, total } = collectContentIssues(root);

  if (errors.length) {
    console.error(`Content validation failed with ${errors.length} error(s):`);
    errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
  } else {
    console.log(`Content validation passed: ${total} entries checked.`);
  }
  if (warnings.length) {
    console.warn(`Warnings (${warnings.length}):`);
    warnings.forEach((warning) => console.warn(`- ${warning}`));
  }
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) validateContent();

