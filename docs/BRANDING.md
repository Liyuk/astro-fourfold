# A Quiet Publication

A static-first personal publication theme for Astro (v0.2.0).

It is designed for independent writers, engineers, researchers, and creators who want more than a chronological list of posts. The theme treats a personal website as a durable publication with interconnected content types, guided reading paths, and an editorial thread-and-node design language.

## Highlights

- **Dual color palettes (New + Classic)**: Switch between **Editorial Emerald** (new default) and **Classic Warm Paper** (v0.1.0 heritage), each with full light and dark modes, zero-FOUC initialization, and `?palette=classic` preview URLs
- **Thread-and-node editorial design**: Build-time SVG reading paths on the hero, client-side read-state memory, reading progress bar, and sticky right-rail table of contents
- **Writing archive & cadence heatmap**: Year × month cadence matrix, year archives, pagination, and CJK/Latin reading-time estimation
- **Redesigned Projects Showcase**: 3-column homepage cards, status filter pills (`active`, `maintained`, `paused`, `archived`), grid/list view toggle, monogram fallbacks, and paired research links
- **Redesigned Research Directory**: Track filtering, version-thread status (`working-paper`, `in-progress`, `published`), abstract callout, paired projects, and one-click Plain Text & BibTeX citations
- **Curated Columns & Photo Essays**: Ordered reading series and an interactive photo gallery carousel + native `<dialog>` diagram lightbox
- **Unified static search & local favorites**: Indexes writing, projects, and research at build time (`/search-index.json`) and saves rich favorite entries locally in `localStorage`
- **Publishing & AI-ready outputs**: RSS, sitemap, `robots.txt`, `/llms.txt`, canonical URLs, Open Graph, and `BlogPosting` / `ScholarlyArticle` JSON-LD
- **GitHub Pages subpath support & Actions CI**: Configurable `SITE_URL` and `BASE_PATH` with automated validation and deployment workflows
- **Strictly sanitized starter**: Zero database, zero server runtime, and zero embedded personal identity or tracking scripts

## Demo

- Live demo (Editorial Emerald): https://liyuk.github.io/astro-fourfold/
- Classic Warm Paper preview: https://liyuk.github.io/astro-fourfold/?palette=classic

## Repository

https://github.com/Liyuk/astro-fourfold

## Why this project

Most blog starters focus on rendering Markdown and listing recent posts. A Quiet Publication adds an editorial information architecture:

- **Writing** preserves the chronological archive and cadence.
- **Columns** provide an intentional reading order.
- **Tags** support lateral exploration.
- **Projects and research** document practice, status, and citable evidence.
- **Photo essays** support visual work without an algorithmic feed.
- **Start, search, favorites, RSS, and `/llms.txt`** help readers—and AI tools—enter and return.

## Design system

The visual language pairs editorial Display Serif headings with clean sans body copy and monospace metadata, driven by semantic CSS variables (`src/styles/tokens.css`), controlled reading widths (`36em`), scrollable tables, code copy buttons, and a unified inline SVG icon set.
