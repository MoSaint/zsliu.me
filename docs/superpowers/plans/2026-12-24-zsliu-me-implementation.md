# zsliu.me 个人学习手记站 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 交付一个湖大红配色的 VitePress 个人学习手记站，本地可预览，并可一键推送到 GitHub Pages 绑定 `zsliu.me`。

**Architecture:** VitePress 1.6 扩展默认主题；Markdown 为唯一内容源，构建期由 Data Loader 汇总笔记/脚本元数据，自定义 Vue 组件呈现首页、归档筛选与脚本卡片；纯前端本地搜索；GitHub Actions 构建静态产物并部署 Pages。

**Tech Stack:** VitePress 1.6.4、Vue 3、TypeScript、pnpm 11、Node 24（CI 用 Node 22+）、@fontsource-variable 字体（Noto Serif SC / Noto Sans SC / Fraunces / Caveat）、Shiki、MiniSearch、GitHub Actions、GitHub Pages。

---

### Task 1: 工程骨架与依赖

**Files:** Create `package.json`, `.gitignore`, `docs/.vitepress/config.mts`, `docs/public/favicon.svg`, `docs/public/CNAME`, `docs/.vitepress/theme/index.ts`.

- [ ] `package.json`：`"type":"module"`, `"packageManager":"pnpm@11.28.5"`；scripts `docs:dev`=`vitepress dev docs --host 127.0.0.1`、`docs:build`=`vitepress build docs`、`docs:preview`=`vitepress preview docs --host 127.0.0.1`、`test:unit`=`node --test tests/*.test.mjs`；dependencies：`vitepress@1.6.4`、`vue@^3.5.48`、字体变量包；devDependencies：`playwright-core`（仅本地测试用）。
- [ ] `.gitignore`：`node_modules/`、`docs/.vitepress/dist/`、`docs/.vitepress/cache/`、`*local*`、`test-results/`。
- [ ] 配置 `title: 'zsliu.me · 学习手记'`, `lang: 'zh-CN'`, `base: '/'`, `cleanUrls: true`, `srcExclude: ['superpowers/**','README.md']`, `ignoreDeadLinks: true`（外链不校验，内部另用脚本检查）, `sitemap.hostname = 'https://zsliu.me'`, `head` favicon/描述。`themeConfig.nav`：首页 `/`、笔记 `/notes/`、脚本 `/scripts/`、关于 `/about`；socialLinks GitHub `https://github.com/MoSaint`；search provider local + zh-CN 文案；footer 关闭默认、由自定义组件渲染；docFooter 中文化。
- [ ] 验证：`node <bundled pnpm> install` 成功；`node <bundled pnpm> run docs:build` 空壳通过。
- [ ] 提交 `chore: 初始化 VitePress 工程`。

### Task 2: 内容数据层与内容校验测试

**Files:** Create `docs/.vitepress/theme/lib/content.ts`（纯函数：`readingMinutes`, `sortByDateDesc`, `collectTags`, `formatDate`）, `tests/content.test.mjs`, `docs/.vitepress/content.data.ts`（Data Loader，导出 `notes`、`scripts`）。Data Loader 用 `createContentLoader('notes/*.md', { excerpt: true, transform })` 等读取 frontmatter/title/description/date/tags/language/sample、`url`、`readingMinutes`（按去掉代码块/标记的正文字符数：中文每 300 字 1 分钟，英文每 200 词 1 分钟，最少 1 分钟）；排除 `index.md`；摘要优先 frontmatter `description`。

- [ ] 先写失败测试：中英混排阅读时长、日期倒序、标签去重计数、标签规范、非法日期报错。
- [ ] 运行 `node --test tests/content.test.mjs` 确认先失败，再实现纯函数使测试通过。
- [ ] 用 VitePress 构建验证 Data Loader 在构建/开发时都能产出数据，首页组件可拿到 3 篇笔记、2 个脚本。
- [ ] 提交 `feat: 添加笔记与脚本内容数据层`。

### Task 3: 示例内容（真实可运行、明确标注）

**Files:** Create `docs/notes/index.md`, `docs/scripts/index.md`, `docs/notes/why-keep-a-learning-log.md`, `docs/notes/debugging-checklist.md`, `docs/notes/write-good-commits.md`, `docs/scripts/batch-rename.md`, `docs/scripts/markdown-word-count.md`, `docs/about.md`, `tests/fixtures/scripts/` 与 `tests/scripts.test.mjs`。

- [ ] 3 篇笔记每篇约 500–800 字，含标题层级、列表、代码/引用等版式元素；frontmatter 带 `sample: true`、`description`、`date`、`tags`。
- [ ] 两个 Python 脚本写成完整可复制代码（仅标准库）：`batch-rename` 默认 dry-run、`--apply` 才落盘、拒绝覆盖同名；`markdown-word-count` 递归目录、忽略围栏代码、统计中英字数/阅读时长。文章中同时给出用途、用法、源码、注意事项与示例输出。
- [ ] 把源码抽到 `tests/fixtures/scripts/`（与文章中的代码块保持一致，可让测试脚本从 Markdown 代码块提取后执行，确保文章里的代码就是被测代码）：批量重命名在临时目录实测 dry-run 不改文件、apply 正确改名、冲突保护生效；字数统计在夹具目录输出预期结果。
- [ ] 提交 `docs: 添加示例笔记、脚本与关于页`。

### Task 4: 湖大红主题与组件

**Files:** Create `docs/.vitepress/theme/index.ts`, `styles/tokens.css`, `styles/base.css`, `styles/home.css`, `styles/pages.css`, `styles/doc.css`; components `Home.vue`, `HomeHero.vue`, `NotebookArt.vue`, `ArchiveList.vue`, `ScriptList.vue`, `TagFilter.vue`, `SampleBanner.vue`, `SiteFooter.vue`, `NotFound.vue`, `PageHeader.vue`, `ReadingProgress.vue`(可选，纯 CSS/JS 轻量)；Modify `docs/index.md`, doc pages through markdown-it containers。

- [ ] `tokens.css` 按设计文档定义亮/暗两套 CSS 变量（`--paper`, `--surface`, `--ink`, `--muted`, `--line`, `--hnu`, `--hnu-deep`, `--highlight`, `--gold`, `--hero-*`）；暗色变量在 `html.dark` 下覆盖；映射到 VitePress `--vp-*` 变量（brand、button、c-bg、c-text、code 等）并覆盖默认主题外观。
- [ ] 引入本地字体包：`@fontsource-variable/noto-serif-sc`（标题）、`@fontsource-variable/noto-sans-sc`（正文/界面）、`@fontsource-variable/fraunces`（拉丁展示/数字）、`@fontsource/caveat`（本子手写小字）；不引用外部 CDN。
- [ ] `Home.vue`：深红 Hero 两栏（眉题、三行宋体大标题、副标题、两枚按钮、右侧 `NotebookArt` CSS 手记本）；下方三个 section：「最近落笔」3 篇（`01/02/03` 大号赭金序号 + 日期/标签 + 标题/摘要）、「小脚本 · 解决具体的小问题」双列卡片、站点简介引文块；内容来自 Data Loader。
- [ ] `ArchiveList.vue` + `TagFilter.vue`：笔记归档按年份分组，标签胶囊可筛选/清除并显示篇数；`ScriptList.vue`：脚本卡片带 `language` 徽标、日期、摘要、标签；无 JS 时默认展示全部。
- [ ] `SampleBanner.vue` 在 `sample: true` 页面顶部显示暖金底「示例内容」提示，在列表卡片显示「示例」小标。
- [ ] `NotFound.vue` 自定义 404；`SiteFooter.vue` 深酒红底，版权、理念句、GitHub；`PageHeader.vue` 统一内页眉题/标题/导语。
- [ ] 文档页：覆盖 VitePress 默认字体/颜色/容器块/表格/引用/代码块，正文最大宽约 780px、桌面右侧大纲、顶部「← 返回笔记/脚本」由主题 slot 或页面 component 注入；增强代码块复制提示中文。
- [ ] 搜索：启用本地搜索；实测中文标题/正文关键词检索，若默认 MiniSearch 对中文失效，则自定义 tokenizer 或本地索引组件实现子串匹配。关键点：`⌘/Ctrl+K` 打开、Esc 关闭、键盘可达。
- [ ] 验证：`pnpm run docs:build` 成功且构建中无死链；提交 `feat: 实现湖大红主题与手记首页`。

### Task 5: 浏览器实测、对比度与动效可达性

**Files:** Create `tests/ui.spec.mjs`（playwright-core，使用本机 Edge/Chrome channel 或 dsh_browser 等价操作）、`tests/check-dist.mjs`、截图存 `test-results/`（git 忽略）；可选 `scripts/contrast.mjs`。

- [ ] 启动 `docs:preview` 后台服务；用 Playwright/内置浏览器在 1440×900 与 390×844 截取：首页亮色、首页暗色、笔记归档、笔记详情、脚本列表、脚本详情、关于、404；`read_image` 人工审阅并修正溢出/错位/截断/可读性问题。
- [ ] 交互断言：导航/移动菜单、标签筛选与清除、中文关键词搜索（如「排错」「手记」）与英文词（如 `Python`）、代码复制按钮、主题切换且刷新后保持、404、所有内部链接返回 200。
- [ ] `check-dist.mjs`：dist 中不含内部文档（superpowers/plans/specs）、包含 `CNAME`、`sitemap.xml`、favicon、404.html、RSS/描述 meta；统计产物与字体体积并记录。
- [ ] WCAG：正文/次墨/链接/按钮/Hero 文字与对应背景对比度 ≥ 4.5（大字≥3）；焦点可见；`prefers-reduced-motion` 下动效关闭；html `lang=zh-CN`。
- [ ] 提交测试与修复 `test: 增加站点构建与浏览器验证`。

### Task 6: 部署配置、README 与上线

**Files:** Create `.github/workflows/deploy.yml`, `README.md`, `docs/.vitepress/config.mts` 中 sitemap/head 最终配置。

- [ ] workflow：`on push branches [main] + workflow_dispatch`；`permissions: contents read, pages write, id-token write`；`concurrency: group pages, cancel-in-progress false`；jobs：build（checkout@v4 → setup-node@v4 node 22 cache pnpm → pnpm/action-setup 用 packageManager → install --frozen-lockfile → docs:build → configure-pages@v5 → upload-pages-artifact@v3 path docs/.vitepress/dist）；deploy（needs build, environment github-pages, deploy-pages@v4）。
- [ ] `README.md`：项目简介/预览命令（本机无全局 Node 时说明用已装 Node）、目录结构、如何新增/修改笔记与脚本（frontmatter 字段与示例）、替换占位文案位置、主题配置位置、部署流程、DNS 记录与排查；不写任何 token/密码。
- [ ] 本地提交并推送 GitHub 新仓库 `MoSaint.github.io`（需浏览器/凭据授权），观察 Actions 成功。
- [ ] GitHub Pages 设置 Source=GitHub Actions、Custom domain `zsliu.me`（同时仓库保留 `docs/public/CNAME`）。
- [ ] 核对 GitHub 官方文档当前 Pages IP 后，仅在阿里云为 `zsliu.me` 设置 @ A（及可选 AAAA）与 www CNAME；等待 DNS/TLS 生效，验证 https://zsliu.me 与 www、强制 HTTPS 和线上核心页面。
- [ ] 更新 README/计划勾选与状态，提交最终文档；保存 timeline 进度与最终结果。

## 验收对照

- 构建成功、产物自检、浏览器实测截图、对比度记录、GitHub Actions 成功运行、线上 HTTPS/域名验证输出，均作为完成证据；未实际验证的不宣称通过。
