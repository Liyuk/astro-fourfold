# Fourfold

> 一个静态优先、内容优先的个人出版物主题。
>
> A static-first personal publication theme for Astro.

**在线演示 / Live demo：** <https://liyuk.github.io/astro-fourfold/>（经典暖纸配色预览：<https://liyuk.github.io/astro-fourfold/?palette=classic>）

Fourfold 把个人站点从“文章列表”收成一套可以长期维护的出版物：写作是档案，专栏和标签负责发现，项目、研究与影像放在同一套静态站点里。v0.2.0 吸收了“线与节点（Thread & Node）”编辑式视觉语法，提供**双主题配色**（默认新版「青墨编辑」与经典「暖纸陶土」，均支持明暗模式切换）、项目展示台、研究版本目录、写作节奏热力图、右侧悬浮目录与图表放大灯箱。搜索、收藏、RSS、`/llms.txt` 和主题切换全部静态运行，不需要后端。仓库里的作者、文章和图片均为占位示例，替换后即可当作自己的起点。

Writing, columns, tags, projects, research notes, and photo essays share one static archive. v0.2.0 brings an editorial thread-and-node design, dual color palettes (Emerald Editorial & Classic Warm Paper, each with light/dark modes), a redesigned Projects Showcase, Research Directory with citation copy, reading cadence heatmap, sticky TOC, lightbox, and `/llms.txt`. All sample content is fictional.

## v0.2.0 核心能力

- **双主题配色 + 明暗模式**：内置两套独立主题色——新版「青墨编辑（`editorial`）」与经典「暖纸陶土（`classic`）」，每套都完整支持浅色与深色模式。顶栏一键切换配色与明暗状态，支持在 `src/data/site.ts` 配置默认值，也支持 `?palette=classic` / `?palette=editorial` 链接直达预览；首屏内联脚本同步 `theme-color` 元标签，无闪烁（zero FOUC）。
- **线与节点视觉母题**：首页 Hero 依据真实专栏和文章数在构建期生成 SVG 阅读路径图，专栏卡片、章节目录、研究版本号与文章阅读状态共用同一套节点语言，配合客户端已读记忆（`localStorage`）自动点亮已读节点。
- **写作档案与节奏热力图**：Markdown 文章、年月 URL、年份归档、按年 × 月聚合的写作节奏热力图（`WritingCadence`）、精选、最近更新、分页、上一篇 / 下一篇。
- **长文阅读体验**：自动右侧悬浮目录（宽屏粘性滚动联动 + 窄屏折叠）、顶部阅读进度条、中英文阅读时长估算、横向滚动表格包裹（`.scroll-wrap`）、代码块一键复制、标题 `#` 锚点复制、相关文章、分享与本机收藏。
- **专栏**：按推荐顺序组织连续阅读路径，不把专栏当成普通分类。
- **项目展示台**：`active`、`maintained`、`paused`、`archived` 四种状态，首页 3 列项目卡片，项目页支持状态筛选胶囊、卡片 / 列表视图切换（持久化到 `localStorage`）、SVG/图片封面与无图项目的 Monogram 兜底卡片，并可关联配套研究。
- **研究目录与论文引用**：支持研究方向（`track`）筛选、`working-paper` / `in-progress` / `published` 状态与版本线、摘要框、关联项目，以及一键复制纯文本与 BibTeX 引用。
- **影像画廊**：封面、短文、带替代文本与图注的交互式轮播画廊，以及支持 100%–250% 缩放的原生 `<dialog>` 图表/图片灯箱。
- **友链与开始页**：按分组展示的外部站点名片，以及按读者问题组织的“从这里开始”入口。
- **全文检索与收藏**：构建期生成 `/search-index.json`，统一检索写作、项目与研究，支持标题/摘要/标签/正文关键词匹配并同步 `?q=`；收藏支持保存标题、类型与日期，纯本地 `localStorage` 存储，支持旧版收藏记录向后兼容。
- **发布与机器可读基础设施**：RSS、sitemap、动态 `robots.txt`、`/llms.txt` 站点索引、canonical、Open Graph、文章 `BlogPosting` / 研究 `ScholarlyArticle` JSON-LD、断线造型 404。
- **内容校验与单元测试**：`npm run validate:content` 检查必填字段、重复 `translationKey`、重复文章 URL、无效专栏、本地图片与项目封面资源存在性以及项目/研究交叉引用；`npm test` 覆盖 frontmatter 行尾、阅读时长、项目分组、研究引用、收藏和已读状态逻辑。
- **GitHub Pages**：用 `SITE_URL` 和 `BASE_PATH` 支持项目子路径。仓库自带 CI 与 Pages 部署工作流。

评论、邮件订阅、云端收藏、统计和 CMS 保持为外部接入，不绑定供应商。内容文件是 Markdown。若要 MDX，再自行加入官方的 `@astrojs/mdx` 集成。

## 界面预览

以下截图均来自本地生产构建（`SITE_URL=https://liyuk.github.io`、`BASE_PATH=/astro-fourfold`），所有内容均为脱敏占位示例：

### 首页 · 新版「青墨编辑」（默认）

首页采用全宽阅读路径纹理、Display Serif 标题、右侧阅读路径面板，下方衔接写作、三列项目卡片与研究摘要。

![首页新版青墨配色](docs/screenshots/homepage.png)

### 首页 · 经典「暖纸陶土」与深色模式

保留 v0.1.0 暖纸陶土（`classic`）与新版青墨（`editorial`）两套独立设计系统，两套均支持深色模式切换。

![首页经典暖纸配色](docs/screenshots/homepage-classic.png)

![首页深色模式](docs/screenshots/homepage-dark.png)

### 文章详情与右侧悬浮目录

文章页在宽屏下自动将目录固定在右侧栏，随阅读进度高亮当前章节节点，并支持代码块复制、章节锚点、横向滚动表格与本地收藏。

![文章详情预览](docs/screenshots/article.png)

### 项目展示台与研究目录

项目页支持状态筛选、卡片/列表切换以及无图项目的 Monogram 卡片；研究页支持方向筛选、版本线以及纯文本 / BibTeX 引用面板。

![项目展示台预览](docs/screenshots/projects.png)

![研究目录预览](docs/screenshots/research.png)

### 专栏、搜索与影像

![专栏预览](docs/screenshots/columns.png)

![搜索预览](docs/screenshots/search.png)

![影像预览](docs/screenshots/photos.png)

## 快速开始

```bash
npm install
npm run dev
```

打开 <http://localhost:4321>。本地开发默认走站点根路径，不需要先配置域名。

验证与生产构建：

```bash
npm test
npm run validate:content
npm run check
npm run build
npm run preview
```

`npm run build` 会先运行内容校验和 `astro check`。与在线演示一致的子路径构建命令是：

```bash
SITE_URL=https://liyuk.github.io BASE_PATH=/astro-fourfold npm run build
```

## 配置

地址由两个环境变量决定，在 `astro.config.mjs` 和 `src/data/site.ts` 里读取。

| 变量 | 作用 | 不要写成 |
| --- | --- | --- |
| `SITE_URL` | 站点源站，用于 sitemap、canonical、RSS、Open Graph、JSON-LD、`llms.txt` | 不要带仓库子路径 |
| `BASE_PATH` | 站点挂在域名下的路径。根路径用 `/` | 不要写完整 URL |

`src/data/site.ts` 会把二者拼成对外地址。子路径如果同时出现在两个变量里，canonical 和 sitemap 会被拼两次。

三种常见部署场景：

### GitHub Pages 项目站点

在线演示就是这种。仓库名 `astro-fourfold`，页面在用户域名的子路径下：

```env
SITE_URL=https://liyuk.github.io
BASE_PATH=/astro-fourfold
```

结果是 <https://liyuk.github.io/astro-fourfold/>。换成自己的仓库时，只改用户名和仓库名，不要把个人域名或私人信息写进主题源码。

仓库里的 [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) 会按 GitHub 上下文自动注入 `SITE_URL` 和 `BASE_PATH`。部署前在仓库 Settings → Pages → Build and deployment 中选择 **GitHub Actions**，推送到 `main` 后工作流会发布 `dist/`。

### GitHub Pages 用户站点或自定义域名

仓库名为 `用户名.github.io` 或绑定自定义域名时，站点挂在域名根路径，需把构建变量改为：

```env
SITE_URL=https://你的域名
BASE_PATH=/
```

### 站点身份与默认主题配色

读者看到的名称与默认配色都在 `src/data/site.ts`：

- `name`、`shortName`、`title`、`description`
- `author.name`、`author.bio`、`author.email`
- `theme.defaultPalette`：默认主题色，可选 `'editorial'`（青墨编辑）或 `'classic'`（经典暖纸陶土）
- `theme.defaultMode`：默认明暗模式，可选 `'system'`、`'light'` 或 `'dark'`
- `social` 链接
- `license`：页脚里的**内容**许可。主题代码本身是 [MIT](LICENSE)（Copyright 2026 Liyuk）；这里的 CC 协议只描述示例站点上的文章，换成你自己的站点后应改成你的内容协议
- `writingPageSize`、`tagIndexThreshold`
- `features`：`search`、`favorites`、`theme`、`paletteSwitch`、`rss`、`share` 等开关

导航文案和顺序在 `src/data/navigation.ts`（顶栏主导航与工具栏分离，`标签` 收纳于右侧工具栏并在超窄屏下移入抽屉菜单）。界面字符串在 `src/data/i18n.ts`。当前示例站点默认语言是 `zh-cn`，schema 和部分助手已为 `en` 预留接口，可在需要时扩展多语言路由。

## 内容作者指南

所有公开内容都在 `src/content/`。frontmatter 不符合 `src/content.config.ts` 时，构建会失败。`draft: true` 可以提交，但不会进入列表、分页、RSS、sitemap、`/llms.txt` 或搜索。

```text
src/content/
├── writing/      写作
├── columns/      专栏
├── projects/     项目
├── research/     研究
├── photos/       影像
└── links/        友链
```

### 写作

```yaml
---
title: "文章标题"
description: "列表、SEO 和 RSS 使用的摘要"
locale: zh-cn
translationKey: optional-stable-id
publishedAt: 2026-08-20
updatedAt: 2026-08-22
author: "作者"
tags: [主题一, 主题二]
featured: true
minutes: 8            # 可选；省略时按中英字数自动估算
column: "专栏名称"
columnOrder: 1
draft: false
---
```

### 专栏

```yaml
---
title: "专栏名称"
description: "这条路径解决什么问题，以及建议如何阅读。"
locale: zh-cn
slug: column-slug
order: 1
draft: false
---
```

### 项目

```yaml
---
title: "项目名称"
description: "一句话说明它是什么、现在处于什么阶段。"
locale: zh-cn
publishedAt: 2026-08-20
updatedAt: 2026-12-14     # 可选
status: active            # active | maintained | paused | archived
type: theme
highlight: "双配色 · 静态出版"  # 可选亮点标签
hero:                     # 可选；省略时正文首图或 Monogram 卡片自动兜底
  src: /projects/fourfold-preview.svg
  alt: "项目结构示意图"
  caption: "可选图注"
parentProject: ""         # 可选；作为附属项目归并到父项目卡片下
relatedResearch: [static-boundaries]  # 可选；关联研究 slug
tags: [Astro, 发布]
externalUrl: https://example.com/
repositoryUrl: https://github.com/example/project
featured: false
draft: false
---
```

### 研究

```yaml
---
title: "笔记标题"
description: "这则笔记现在主张什么。"
locale: zh-cn
publishedAt: 2026-08-20
updatedAt: 2026-09-01     # 可选
kind: note                # 自由文本，例如 note、preprint
status: working-paper     # working-paper | in-progress | published
track: "站点架构"         # 可选研究方向（研究页筛选维度）
version: "0.3"
tags: [架构]
relatedProjects: [fourfold-starter]   # 可选；关联项目 slug
paperUrl: https://example.com/paper
codeUrl: https://github.com/example/project
draft: false
---
```

### 影像与友链

- **影像 (`src/content/photos/`)**：包含 `slug`、`order`、`cover` 和 `photos: [{ src, alt, caption }]`。本地资源放 `public/` 下，支持画廊交互轮播与缩略图切换。
- **友链 (`src/content/links/`)**：包含 `url`（必须是 `http`/`https`）、`group`、`order`，以名片网格分组展示。

## 架构速览

```mermaid
flowchart LR
  Content[src/content\nMarkdown 内容] --> Schema[content.config.ts\nSchema 校验]
  Schema --> Query[src/lib/content.ts\n查询 / 项目与研究元数据]
  Config[src/data/site.ts\n站点与双配色配置] --> Layout[BaseLayout / SEO]
  Query --> Pages[Astro 静态页面]
  Layout --> Pages
  Pages --> Output[HTML / RSS / sitemap / llms.txt / search-index]
  Output --> Deploy[GitHub Pages / 静态 CDN]
```

目录、图标系统和运行时边界见 [`PROJECT.md`](PROJECT.md)。面向 Astro 主题站的英文介绍见 [`docs/BRANDING.md`](docs/BRANDING.md) 和 [`docs/ASTRO-THEME-SUBMISSION.md`](docs/ASTRO-THEME-SUBMISSION.md)。

```text
src/
├── components/
│   ├── blog/         PostCard、TableOfContents、WritingCadence、ReadingProgress、Pagination、TagList
│   ├── chrome/       Header（含双配色与明暗切换）、Footer、Icon
│   └── islands/      ShareRow、FavoriteButton、CopyLink、DiagramLightbox
├── content/          Markdown 内容集合
├── data/             站点配置、导航、界面文案
├── layouts/          BaseLayout（zero-FOUC 双配色初始化 + 代码复制/表格包裹/已读记录）
├── lib/              内容查询、URL、主题状态、已读记忆、阅读时长、项目与研究元数据、收藏
├── pages/            页面、RSS、搜索索引、llms.txt
└── styles/           tokens（双配色明暗变量）、global、prose
```

## 部署与页面路径

1. 改 `src/data/site.ts`，以及构建环境里的 `SITE_URL` 和 `BASE_PATH`。
2. 换掉 `public/og-default.svg`、`public/favicon.svg` 和全部示例内容。
3. 确认草稿、外链、项目与研究关联和图片 `alt`。
4. 运行 `npm run check && npm run build`。
5. 在真实域名上检查首页、文章、项目、研究、RSS、sitemap、`llms.txt`、canonical 和 404。

页面路径：

```text
/                    首页
/start/              开始
/writing/            写作与节奏热力图
/writing/page/2/     写作分页
/writing/2026/       年份归档
/columns/            专栏
/projects/           项目展示台（卡片/列表 + 状态筛选）
/research/           研究目录（方向筛选 + 版本线 + 引用）
/photos/             影像画廊
/about/              关于
/links/              友链
/tags/               标签
/search/             站内搜索（写作 / 项目 / 研究）
/favorites/          本地收藏
/rss.xml             RSS
/llms.txt            AI / 机器可读站点索引
```

## 公开发布入口

- 在线演示：<https://liyuk.github.io/astro-fourfold/>（经典配色：<https://liyuk.github.io/astro-fourfold/?palette=classic>）
- GitHub 仓库：<https://github.com/Liyuk/astro-fourfold>
- [变更日志](CHANGELOG.md) · 版本发布：<https://github.com/Liyuk/astro-fourfold/releases>（首个归档版本：<https://github.com/Liyuk/astro-fourfold/releases/tag/v0.1.0>）
- GitHub Discussions 介绍帖：<https://github.com/Liyuk/astro-fourfold/discussions/1>
- Astro Showcase 提交评论：<https://github.com/withastro/roadmap/discussions/521#discussioncomment-18099696>
- Astro Theme Portal：<https://portal.astro.build/>

主题代码以 [MIT](LICENSE) 发布，版权人 Liyuk，年份 2026。页脚里的 CC BY-NC-SA 只是 `src/data/site.ts` 的内容许可占位，可以改成你自己的内容协议；它不是主题代码的许可证。
