# zsliu.me · 学习手记

> 写点代码，记点心得。

用 **VitePress** 手工搭建的个人静态站：记录写过的相关小脚本、学习笔记，以及一路踩坑攒下来的经验。视觉上取湖南大学的“湖大红”为主色，配暖纸白、赭金与墨蓝，做成一本摊开在桌面上的手记本。

- 主域名：[zsliu.me](https://zsliu.me)（`docs/public/CNAME` 已固定）
- 托管方式：GitHub Pages（GitHub Actions 自动构建、部署）
- 仓库结构不依赖任何外部图床，字体随站点自托管，访问不调用第三方资源

## 已经有什么

| 页面 | 说明 |
| --- | --- |
| 首页 `/` | 手记本插画 Hero、站点数据、最近笔记、脚本推荐、关于入口 |
| 笔记 `/notes/` | 按年份归档的时间线；支持标签筛选（再点一次同一标签即可取消） |
| 脚本 `/scripts/` | 双列脚本卡片；支持按标签筛选 |
| 脚本详情 | 用法说明 + 带行号的完整源码；代码块右上角可一键复制 |
| 关于 `/about` | 站点缘起、内容导航、配色说明、个人卡片、GitHub 入口 |
| 404 | 手写风自定义找不到页面，可回到首页或翻笔记 |

全站还包含：

- 亮色 / 暗色双主题，选择写入浏览器并跟随刷新保留
- 本地全文搜索（中文按单字 + 相邻二元词切分，英文按单词；无需 Algolia 或任何密钥）
- 移动端适配：390px 宽度下无横向溢出，导航收进汉堡菜单，正文标题自动均衡换行
- 键盘可达：可见焦点环、“跳到主要内容”链接、`prefers-reduced-motion` 下关闭动画
- SEO：每页独立标题与描述、绝对 canonical、`sitemap.xml`、`robots.txt`、404 `noindex`

当前三篇笔记与两个 Python 脚本是**示例内容**，因此带有“示例”角标。它们都是可运行、可检查的真实样例，用来展示版式与功能；之后可以逐步换成你自己的记录与脚本。

## 技术栈

- [VitePress 1.6.4](https://vitepress.dev/) + Vue 3
- 自托管字体：[Noto Serif SC](https://fontsource.org/fonts/noto-serif-sc)、[Noto Sans SC](https://fontsource.org/fonts/noto-sans-sc)、[Fraunces](https://fontsource.org/fonts/fraunces)、[Caveat](https://fontsource.org/fonts/caveat)
- 代码高亮：Shiki `dark-plus`（标点明亮，在暖墨色底上不丢点）
- 测试：Node 内置 `node:test` + `playwright-core`（调用本机 Edge/Chrome，或 CI 安装的 Chromium）
- 包管理：pnpm 11（`packageManager: pnpm@11.28.5`）

## 本地开发

要求 Node.js 24+、pnpm 11+。

```bash
pnpm install
pnpm docs:dev        # http://127.0.0.1:5173
```

生产构建与本地预览：

```bash
pnpm docs:build      # 输出到 docs/.vitepress/dist
pnpm docs:preview    # http://127.0.0.1:4173
```

> 如果同时开着 `docs:preview`，不要重新执行 `docs:build`：构建会替换 `dist/assets` 里的带哈希文件名，正在预览的进程会短暂读不到旧文件。先停预览，再构建、再启动即可。

## 写一篇新笔记

在 `docs/notes/` 新建 Markdown 文件（文件名建议用英文短横线 slug，例如 `my-first-note.md`）：

```markdown
---
title: 标题会显示在列表、页面标题与搜索里
description: 一两句话的摘要，会出现在归档列表和搜索索引里
date: 2026-12-24
tags: [学习笔记, 方法]
# sample: true   # 示例内容才加；真实文章不要写这一行
---

# 标题（正文里再写一遍 H1）

正文从这里开始……
```

保存后列表、首页“最近在写”、标签筛选、搜索索引会自动更新——不需要改任何组件。日期越新排得越靠前。

## 添加一个小脚本

在 `docs/scripts/` 新建 Markdown 文件：

````markdown
---
title: 脚本名称
description: 它会解决什么问题，怎么用，会出现在卡片与摘要里
date: 2026-12-24
tags: [Python, 效率]
language: Python
# sample: true   # 同样是示例才加
---

# 脚本名称

先说怎么用，再放完整源码：

```python
#!/usr/bin/env python3
# 直接可运行的完整脚本
```
````

- 代码块会由 VitePress 自动加行号、语法高亮和复制按钮。
- 如果你想保留仓库自带的两个脚本测试，文章里第一个 `python` 代码块应当是完整、可独立运行的脚本；测试会直接抽出它来执行。
- 新增其他语言的脚本也可以，`language` 字段是卡片右上角显示的标签。

## 换成你自己的介绍

- `docs/about.md`：页面标题、描述（正文内容来自 `AboutPage.vue`，文字在组件模板里，搜索“关于这本书的颜色”等即可定位）。
- GitHub 链接：`docs/.vitepress/config.mts` 的 `socialLinks`、`AboutPage.vue` 中的地址（当前为 `MoSaint`）。
- 首页文案：`docs/.vitepress/theme/components/Home.vue`、`NotebookArt.vue`。
- 主题色集中定义在 `docs/.vitepress/theme/styles/base.css` 顶部的 CSS 变量。

## 测试与验证

```bash
pnpm docs:build
pnpm test:unit       # 内容工具函数、中文搜索分词、两个 Python 脚本的安全行为
pnpm test:dist       # 构建产物契约：CNAME、canonical、sitemap、资源、搜索索引、404 noindex 等
# 先在一个终端启动 pnpm docs:preview，再在另一个终端：
pnpm test:ui         # 桌面 1440×900 + 手机 390×844 的真实浏览器测试
```

- `pnpm test:unit` 中脚本测试需要 Python 3.10+。默认调用 `python`；如果它不在 PATH，可临时指定：<code>PYTHON=/path/to/python pnpm test:unit</code>（Windows PowerShell：`$env:PYTHON="C:\path\to\python.exe"; pnpm test:unit`）。
- `pnpm test:ui` 优先寻找本机 Edge / Chrome；找不到时可用 `pnpm exec playwright-core install chromium` 安装一份 Chromium。截图输出到 `test-results/`（已忽略，不提交）。
- 测试覆盖 19 项浏览器检查：全部路由与 404、导航、字体、对比度、键盘焦点、主题持久化、笔记/脚本筛选、文章页与脚本页渲染、复制按钮、中英文搜索、移动端菜单与搜索、减少动态效果等。

### 持续集成

`.github/workflows/deploy.yml` 在每次推送到 `main` 或手动触发时执行：

1. 安装依赖（`pnpm install --frozen-lockfile`）
2. 跑单元测试 → 构建 → 产物契约检查 → 启动预览并跑完整浏览器测试
3. 全部通过后，把 `docs/.vitepress/dist` 作为 GitHub Pages 制品上传并部署

任何一步失败都不会覆盖线上版本。

## 部署到 GitHub Pages（一次性配置）

仓库推送到 GitHub 后：

1. **Settings → Pages → Build and deployment**：Source 选择 **GitHub Actions**。
2. 首次推送后等待 `Deploy zsliu.me to GitHub Pages` 工作流变绿。
3. **Settings → Pages → Custom domain** 填 `zsliu.me`，等待 GitHub 校验通过后勾选 **Enforce HTTPS**。
4. 在域名注册商处配置 DNS（本仓库使用阿里云）：
   - 根域名 `zsliu.me`：添加四条 `A` 记录，主机记录 `@`，值分别为 `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`（四个都加）。
   - 可选的 `www`：添加 `CNAME` 记录，主机记录 `www`，值 `YOUR_GITHUB_USERNAME.github.io`。
   - 仓库 Pages 的 Custom domain 填 `zsliu.me`（主域名）；`www` 是可选项，配好后访问 `www.zsliu.me` 通常会被 GitHub Pages 重定向到主域名。
   - 如果域名的 DNS 服务器不在阿里云（例如托管在 Cloudflare），记录要到实际的 DNS 托管处添加。
5. 生效后访问 `https://zsliu.me`；GitHub Pages 会给该自定义域名签发 HTTPS 证书，首次可能需要几分钟到几十分钟。

## 目录速览

```text
.
├─ .github/workflows/deploy.yml        # CI：测试 → 构建 → 部署 Pages
├─ docs/
│  ├─ .vitepress/
│  │  ├─ config.mts                    # 站点配置、导航、搜索、canonical、404 noindex
│  │  ├─ lib/search.mjs                # 可被序列化的中英文分词器
│  │  └─ theme/
│  │     ├─ Layout.vue                 # 全局外壳与各页 slot 分发
│  │     ├─ index.ts                   # 主题入口：注册组件与四份样式
│  │     ├─ components/                # Home / ArchiveList / ScriptList / AboutPage / 404 等
│  │     ├─ data/                      # notes.data.ts、scripts.data.ts 内容加载器
│  │     ├─ lib/content.mjs            # 标签、日期、阅读时长等纯函数
│  │     └─ styles/                    # base(设计变量) / home / pages / doc
│  ├─ notes/                           # 笔记 Markdown
│  ├─ scripts/                         # 脚本 Markdown
│  ├─ public/                          # CNAME、favicon、logo、robots.txt（原样拷贝到 dist）
│  ├─ about.md                         # 关于页路由
│  └─ superpowers/                     # 设计文档与实施计划（不参与构建）
├─ tests/                              # 单元、构建产物、浏览器测试
└─ package.json / pnpm-lock.yaml
```

## 说明

- `docs/superpowers/` 里的设计稿与计划记录的是搭建过程，已通过 `srcExclude` 排除，不会发布到线上。
- 示例笔记（如“为什么我开始写学习手记”）是演示版式用的初始文案，不代表你的真实经历；关于页明确标为「占位简介（初稿）」，只链接已确认的公开 GitHub 账号，不包含学校、微博等未经本人确认的信息。上线后随时替换成自己的内容。
- 本项目为个人自用站点，未附加开源许可证；公开仓库不等于授予他人商用或再分发授权。
