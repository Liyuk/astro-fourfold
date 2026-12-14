# Changelog

All notable changes to Fourfold (`Liyuk/astro-fourfold`) are documented in this file.

## [v0.2.0] - 2026-12-14

### Added
- **Dual Color Palettes & Light/Dark Modes**: Added the Editorial Emerald (`editorial`) palette alongside the Classic Warm Paper (`classic`) palette, with light/dark mode support, URL preview overrides (`?palette=classic` / `?palette=editorial`), zero-FOUC inline initialization, and synced `theme-color` metadata.
- **Thread-and-Node Editorial Design**: Added build-time SVG reading-path Hero artwork driven by real column and article counts, unified node styling across columns, chapters, research version lines, and client-side read-state tracking (`localStorage`).
- **Redesigned Projects Showcase**: Added `active`, `maintained`, `paused`, and `archived` status filters, grid/list view toggle (`localStorage`), SVG/image hero covers, Monogram fallback cards, `parentProject` grouping, and `relatedResearch` cross-links.
- **Research Directory & Citations**: Added research track (`track`) filtering, `working-paper` / `in-progress` / `published` version lines, abstract blocks, paired project links, and one-click plain-text / BibTeX citation copy.
- **Writing Cadence & Longform Reading Tools**: Added year × month `WritingCadence` heatmap, sticky right-rail table of contents with scroll spy (collapsed at top on narrow viewports), reading progress indicator, code block copy buttons, heading anchor copy, and native `<dialog>` `DiagramLightbox` zoom (100%–250%).
- **Machine-Readable `/llms.txt` & Unified Search**: Added `/llms.txt` site index and expanded `/search-index.json` across writing, projects, and research.
- **Enhanced Content Validation & Tests**: Validated project hero assets, project/research statuses, `parentProject` references, `relatedResearch` / `relatedProjects` cross-references, and cross-collection tag slug collisions, backed by `npm test`.

## [v0.1.0] - 2026-08-20

### Added
- Initial static-first personal publication release for Astro with writing archive, columns, tags, projects, research notes, photo essays, links, `/rss.xml`, sitemap, `/search-index.json`, `localStorage` favorites, content validation (`npm run validate:content`), and GitHub Pages deployment workflows.
