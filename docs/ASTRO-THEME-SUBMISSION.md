# Astro Theme Submission

This file is the prepared submission copy for the Astro Dev Portal (`v0.2.0`).

## Theme name

A Quiet Publication (Fourfold)

## Repository

https://github.com/Liyuk/astro-fourfold

## Demo

https://liyuk.github.io/astro-fourfold/

(Classic Warm Paper palette preview: https://liyuk.github.io/astro-fourfold/?palette=classic)

## Short description

A static-first editorial publication theme for Astro with dual color palettes (Editorial Emerald & Classic Warm Paper), writing cadence, columns, projects showcase, research directory with citations, photo essays, search, favorites, RSS, and `/llms.txt`.

## Full description

A Quiet Publication (`astro-fourfold`) is a reusable Astro theme for independent writers, engineers, researchers, and creators. It treats a personal website as a durable publication instead of a chronological post feed.

The theme separates content types from reading paths:

- **Writing** for chronological archives, year pages, and a year-by-month writing cadence heatmap;
- **Columns** for ordered, guided reading with client-side read-node memory;
- **Tags** for cross-content lateral exploration;
- **Projects Showcase** with status filtering (`active`, `maintained`, `paused`, `archived`), grid/list switcher, monogram fallbacks, and paired research;
- **Research Directory** with track filters, version-thread status, abstracts, and one-click Plain Text & BibTeX citations;
- **Photo Essays** with masonry layout, interactive carousel, and native `<dialog>` image/diagram lightbox;
- **Start, Unified Search, Local Favorites, RSS, and `/llms.txt`** for discovery and return visits.

In v0.2.0, the theme ships **two full design palettes** — **Editorial Emerald** (new default) and **Classic Warm Paper** (`v0.1.0` palette) — both supporting light and dark modes with zero-FOUC initialization, header palette/mode toggles, and `?palette=` preview URLs.

The starter contains no real author identity, private data, analytics beacons, database, server runtime, or vendor lock-in.

## Features

- Dual color palettes (Editorial Emerald + Classic Warm Paper), each with light & dark modes
- Thread-and-node editorial design system & hero reading-path SVG visualization
- Markdown content collections with schema and cross-reference validation
- Writing archive with cadence heatmap, year pages, and pagination
- Sticky right-rail Table of Contents + top reading progress bar + read-state tracking
- Scroll-wrapped tables, Shiki dual-theme code blocks with copy button, and heading `#` anchors
- Projects Showcase (grid/list view toggle, status filters, monogram cards, paired research)
- Research Directory (track filters, version-thread, abstract callout, Plain Text & BibTeX copy)
- Photo essays with interactive carousel and zoom lightbox
- Unified static search index (`/search-index.json`) and `?q=` query sync
- Browser-local favorites (`localStorage`)
- RSS, sitemap, dynamic `robots.txt`, `/llms.txt`, canonical, Open Graph, and JSON-LD
- GitHub Pages project-subpath support & Actions CI/CD workflows

## Technical details

- Framework: Astro 7 (static output)
- Content: Astro Content Collections, Markdown
- Language: TypeScript
- Deployment: GitHub Pages, CDN, static hosting
- License: MIT for the theme code (Copyright 2026 Liyuk). `src/data/site.ts` only supplies a replaceable content-license label for the site footer.

## Screenshots

Use `docs/screenshots/theme-cover.png` as the featured theme image (16:9, 1600×900 preview).

Additional screenshots:

- `docs/screenshots/homepage.png` (Editorial Emerald light)
- `docs/screenshots/homepage-classic.png` (Classic Warm Paper light)
- `docs/screenshots/homepage-dark.png` (Editorial Emerald dark)
- `docs/screenshots/article.png` (Article reading layout & sticky TOC)
- `docs/screenshots/projects.png` (Projects Showcase)
- `docs/screenshots/research.png` (Research Directory)
- `docs/screenshots/columns.png` (Columns)
- `docs/screenshots/search.png` (Unified Search)
- `docs/screenshots/photos.png` (Photo Essays)

## Submission notes

Astro Dev Portal requires GitHub authentication before the theme submission form is available:

https://portal.astro.build/

After logging in, use this document as the source for the theme name, links, description, screenshots, and feature list.
