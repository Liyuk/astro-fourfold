# Project · Fourfold

## 项目定位

Fourfold 是一个面向独立作者、工程师、研究者和创作者的静态个人出版物 starter（当前版本 `v0.2.0`）。

它要解决的不是“如何显示一篇 Markdown”，而是当个人内容开始积累后，如何让不同类型的作品仍然拥有清晰、可持续的关系：

- 写作按时间沉淀，并用节奏热力图呈现长期输出；
- 专栏按顺序组织学习，并用“线与节点”标出阅读进度；
- 标签提供横向发现；
- 项目和研究提供实践证据、状态流转与版本引用；
- 影像和友链表达作者的其他兴趣；
- 开始页帮助新读者找到入口；
- RSS、搜索、本地收藏和 `/llms.txt` 支持长期回访与机器引用。

## 灵感与抽象范围

本项目抽象了一套编辑型个人出版物信息架构与“线与节点（Thread & Node）”视觉语言，同时将作者身份、业务内容与私人数据彻底剥离：

1. 内容类型与阅读方式分离：写作、项目、研究、影像是内容类型；专栏、标签、搜索和收藏是阅读方式。
2. 首页同时承担品牌介绍、专栏阅读面板、精选、最近更新、三列项目展示与研究摘要导流。
3. 专栏是有篇序的阅读路径，不是普通分类；项目和研究之间支持双向关联（`relatedResearch` / `relatedProjects`）。
4. 双主题设计系统：保留 v0.1.0 暖纸陶土（`classic`）与 v0.2.0 青墨编辑（`editorial`）两套独立配色，各自完整适配浅色与深色模式。
5. 编辑感来自字体尺度（Display Serif 标题与无衬线正文区分）、留白、节点连线与文字层级，而非装饰组件。
6. 静态 URL、RSS、sitemap、`/llms.txt` 与年份归档让内容具备出版物的保存感。

本项目不包含任何真实作者的文章、照片、个人域名、统计埋点、评论后端或隐私信息；所有示例内容均为占位内容。

## 设计原则

### 1. 内容模型先于页面模型

页面是内容集合的不同投影。新增一个标签、年份或研究方向不需要手写新页面；页面由 `src/content.config.ts` schema 和查询助手自动派生。

### 2. 专栏不等于分类

分类回答“它属于什么”，专栏回答“建议按什么顺序读”。因此文章可以有多个标签，但最多关联一个专栏及一个篇序。

### 3. 静态优先，交互有边界

构建期完成页面、RSS、sitemap、`/llms.txt`、SEO 元数据、Hero 路径 SVG 和搜索数据；浏览器端只负责双主题配色与明暗切换、轻量搜索、本地收藏、已读状态记忆、项目筛选/视图切换、研究筛选/引用复制、图片灯箱、画廊轮播与链接/代码复制。

### 4. 外部能力可插拔

评论、邮件订阅、登录、云端收藏、分析、CMS 都不是核心模板的一部分。它们应由配置或独立组件接入，不污染内容层和静态构建层。

### 5. 诚实的示例

模板示例只展示结构和能力，不模拟一个真实作者的经历、作品或社会关系。使用者开始发布前应替换 `src/data/site.ts` 中的作者、域名、社交链接、许可证和 `src/content/` 示例内容。

## 页面截图

以下截图来自本地生产构建（`SITE_URL=https://liyuk.github.io`，`BASE_PATH=/astro-fourfold`），展示仓库中的虚构示例内容：

### 首页（新版青墨 vs 经典暖纸 vs 深色）

![首页青墨配色](docs/screenshots/homepage.png)

![首页经典暖纸配色](docs/screenshots/homepage-classic.png)

![首页深色模式](docs/screenshots/homepage-dark.png)

### 文章详情、项目展示台与研究目录

![文章详情预览](docs/screenshots/article.png)

![项目展示台预览](docs/screenshots/projects.png)

![研究目录预览](docs/screenshots/research.png)

## 运行时能力边界

| 能力 | 发生位置 | 是否需要后端 | 说明 |
| --- | --- | --- | --- |
| Markdown 渲染与 Shiki 高亮 | 构建期 | 否 | 生成静态 HTML 与双主题高亮变量 |
| 标签/年份/专栏/研究方向索引 | 构建期 | 否 | 从内容集合自动派生 |
| RSS / sitemap / robots / llms.txt | 构建期 | 否 | 使用 `SITE_URL` 和 `BASE_PATH` |
| 搜索索引 | 构建期 | 否 | 输出 `/search-index.json`（写作、项目、研究） |
| 站内搜索与筛选 | 浏览器 | 否 | 轻量客户端过滤 + `?q=` 同步 |
| 双配色与明暗切换 | 浏览器 | 否 | CSS variables + `localStorage` + `?palette=` 预览 |
| 收藏与已读节点记忆 | 浏览器 | 否 | 仅保存在当前设备 `localStorage` |
| 图片灯箱 / 画廊 / 复制 | 浏览器 | 否 | 原生 `<dialog>` + Clipboard API（带回退） |
| 评论 / 邮件订阅 | 外部服务 | 通常是 | 当前未绑定供应商 |

## 视觉 Token 与双主题系统

视觉系统集中在 `src/styles/tokens.css`：

- **两套配色**：默认 `editorial`（青墨 `#f8f9f8` / `#0f7b5f`，深色 `#121614` / `#34c79a`）与经典 `classic`（暖纸 `#f6f5f0` / `#b0472e`，深色 `#1b1b19` / `#ee8969`）。
- **核心语义变量**：`--paper`、`--paper-strong`、`--paper-deep`、`--ink`、`--body`、`--muted`、`--line`、`--line-strong`、`--accent`、`--accent-strong`、`--accent-soft`、`--band`、`--band-line`、`--cad-0`..`--cad-4`。
- **防闪烁加载**：`BaseLayout.astro` 内联 `<head>` 脚本同步解析 `?palette=`、`localStorage`（`fourfold-palette` / `fourfold-theme`）与 `prefers-color-scheme`，同步更新 `<meta name="theme-color">`。

## 图标系统

界面图标集中在 `src/components/chrome/Icon.astro`（`24 × 24` viewBox、统一 `1.7` 线宽、`currentColor`、`sm / md / lg` 三档尺寸），覆盖导航、搜索、收藏、双配色/主题切换、视图切换（`grid` / `list`）、复制、外部链接与关闭等全部交互。

## 发布验收标准

- `npm run check`（单元测试 + 内容校验 + `astro check`）无错误。
- 根路径与 `BASE_PATH=/astro-fourfold` 下的 `npm run build` 均成功。
- 真实域名下 RSS、sitemap、`robots.txt`、`llms.txt` 和 canonical 正确且无重复子路径。
- 草稿不出现在任何公开索引或机器可读产物中。
- 脱敏检查无个人域名、真实邮箱、验证 token、分析脚本或真实个人素材。
- 所有图片有有意义的 `alt`，桌面端（1440px）与移动端（375px）均无横向溢出，双配色与明暗模式均可读且键盘可操作。
