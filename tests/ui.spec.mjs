// End-to-end UI checks for the built site.
//
// 1. Build:  pnpm docs:build
// 2. Serve:  pnpm docs:preview   (http://127.0.0.1:4173)
// 3. Test:   pnpm test:ui
//
// Uses a locally installed Microsoft Edge / Chrome when present, otherwise the
// Chromium installed for playwright-core (`pnpm exec playwright-core install chromium`).
// Override with EDGE_PATH / CHROME_PATH or BASE_URL if your setup differs.
// Screenshots land in test-results/ (gitignored).
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const shotsDir = join(rootDir, 'test-results')
const BASE_URL = (process.env.BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '')
const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 390, height: 844 }

const candidates = [
  process.env.EDGE_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean)
const executablePath = candidates.find((candidate) => existsSync(candidate))

mkdirSync(shotsDir, { recursive: true })
const passed = []
const failed = []

async function step(name, fn) {
  try {
    await fn()
    passed.push(name)
    console.log(`  ok  ${name}`)
  } catch (error) {
    failed.push({ name, error })
    console.error(`FAIL  ${name}\n      ${String(error?.message || error).split('\n').join('\n      ')}`)
  }
}

const norm = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()

function parseRgb(value) {
  const match = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/)
  if (!match) throw new Error(`Cannot parse color: ${value}`)
  return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]), a: match[4] === undefined ? 1 : Number(match[4]) }
}

function contrastRatio(foreground, background) {
  const channel = (v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  const luminance = (c) => 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b)
  const fg = parseRgb(foreground)
  const bg = parseRgb(background)
  assert.ok(fg.a > 0.95 && bg.a > 0.95, `expected opaque colors, got ${foreground} on ${background}`)
  const l1 = luminance(fg)
  const l2 = luminance(bg)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

const browser = await chromium.launch(executablePath ? { executablePath, headless: true } : { headless: true })

async function newPage(context, consoleErrors, pageErrors) {
  const page = await context.newPage()
  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    const url = page.url()
    // Requesting the 404 route itself naturally logs a 404 network error.
    if (/404|missing-page|does-not-exist/.test(url + message.text())) return
    consoleErrors.push(`${url}: ${message.text()}`)
  })
  return page
}

async function goto(page, path, expectedStatus = 200) {
  const response = await page.goto(`${BASE_URL}${path}`, { waitUntil: 'networkidle' })
  assert.ok(response, `${path}: no response`)
  assert.equal(response.status(), expectedStatus, `${path}: unexpected HTTP status`)
  await page.evaluate(() => document.fonts.ready)
  return response
}

async function setTheme(page, theme) {
  const isDark = () => page.evaluate(() => document.documentElement.classList.contains('dark'))
  if ((await isDark()) === (theme === 'dark')) return
  const headerToggle = page.locator('.VPNavBarAppearance .VPSwitchAppearance')
  if (await headerToggle.isVisible().catch(() => false)) {
    await headerToggle.click()
  } else {
    // Mobile keeps the appearance switch inside the hamburger sheet.
    const hamburger = page.locator('.VPNavBarHamburger')
    await hamburger.click()
    await page.locator('.VPNavScreen').waitFor({ state: 'visible' })
    await page.locator('.VPNavScreenAppearance .VPSwitchAppearance').click()
    await hamburger.click()
    await page.locator('.VPNavScreen').waitFor({ state: 'hidden' })
  }
  await page.waitForFunction((dark) => document.documentElement.classList.contains('dark') === dark, theme === 'dark')
}

async function capture(page, name) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(250)
  await page.screenshot({ path: join(shotsDir, `${name}.png`), fullPage: true })
}

async function assertNoOverflow(page, label) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  assert.ok(metrics.scrollWidth <= metrics.innerWidth + 1, `${label}: horizontal overflow ${metrics.scrollWidth} > ${metrics.innerWidth}`)
}

// ============================================================
// Desktop
// ============================================================
const desktopConsole = []
const desktopPageErrors = []
const desktopContext = await browser.newContext({
  viewport: DESKTOP,
  colorScheme: 'light',
  locale: 'zh-CN',
  permissions: ['clipboard-read', 'clipboard-write'],
})
const desktop = await newPage(desktopContext, desktopConsole, desktopPageErrors)

await step('所有公开路由返回 200，未知地址返回 404', async () => {
  for (const path of [
    '/',
    '/notes/',
    '/notes/why-keep-a-learning-log',
    '/notes/debugging-checklist',
    '/notes/write-good-commits',
    '/scripts/',
    '/scripts/batch-rename',
    '/scripts/markdown-word-count',
    '/about',
  ]) {
    const response = await goto(desktop, path)
    assert.equal(response.status(), 200, path)
  }
  await goto(desktop, '/this-page-does-not-exist', 404)
  assert.equal(await desktop.locator('.not-found').count(), 1)
})

await step('首页：导航、粘性顶栏、四段内容与中英文自托管字体', async () => {
  await goto(desktop, '/')
  assert.match(await desktop.title(), /zsliu\.me/)
  assert.equal(await desktop.getAttribute('html', 'lang'), 'zh-CN')
  assert.equal(norm(await desktop.locator('.home-hero__title').innerText()).replace(/\s+/g, ''), '把学会的，写下来。')

  const nav = await desktop.locator('.VPNavBarMenu .VPNavBarMenuLink').evaluateAll((links) =>
    links.map((link) => ({ text: link.innerText.trim(), href: link.getAttribute('href'), visible: !!(link.offsetWidth || link.offsetHeight) })),
  )
  assert.deepEqual(nav.map((link) => link.text), ['首页', '笔记', '脚本', '关于'])
  assert.deepEqual(nav.map((link) => link.href), ['/', '/notes/', '/scripts/', '/about'])
  assert.ok(nav.every((link) => link.visible), 'desktop navigation links should be visible')

  for (const selector of ['.home-hero', '.home-stats', '.home-notes', '.home-scripts', '.home-about', '.site-footer']) {
    assert.ok(await desktop.locator(selector).isVisible(), `missing homepage section ${selector}`)
  }
  assert.ok((await desktop.locator('.note-teaser').count()) >= 3, 'home should show at least three note teasers')
  assert.ok((await desktop.locator('.script-feature').count()) >= 2, 'home should show two script features')

  const layout = await desktop.evaluate(() => {
    const nav = document.querySelector('.VPNav')
    const hero = document.querySelector('.home-hero')
    return {
      navPosition: getComputedStyle(nav).position,
      navHeight: Math.round(nav.getBoundingClientRect().height),
      heroTop: Math.round(hero.getBoundingClientRect().top),
    }
  })
  assert.equal(layout.navPosition, 'sticky')
  assert.ok(Math.abs(layout.navHeight - 68) <= 2, `navigation height ${layout.navHeight}`)
  assert.ok(Math.abs(layout.heroTop - layout.navHeight) <= 2, `hero starts at ${layout.heroTop}, nav ends at ${layout.navHeight}`)

  const fonts = await desktop.evaluate(async () => {
    await document.fonts.ready
    return {
      status: document.fonts.status,
      serif: document.fonts.check('16px "Noto Serif SC Variable"', '手记'),
      sans: document.fonts.check('16px "Noto Sans SC Variable"', '手记'),
      latin: document.fonts.check('16px "Fraunces Variable"', 'Keep'),
      hand: document.fonts.check('16px "Caveat"', 'start small'),
      titleFamily: getComputedStyle(document.querySelector('.home-hero__title')).fontFamily,
    }
  })
  assert.equal(fonts.status, 'loaded')
  assert.ok(fonts.serif && fonts.sans && fonts.latin && fonts.hand, `font checks: ${JSON.stringify(fonts)}`)
  assert.match(fonts.titleFamily, /Fraunces Variable/)
  assert.match(fonts.titleFamily, /Noto Serif SC Variable/)
  await assertNoOverflow(desktop, 'home desktop')

  const colors = await desktop.evaluate((selectors) =>
    selectors.map((selector) => {
      const element = document.querySelector(selector)
      if (!element) return { selector, missing: true }
      let node = element
      let background = 'rgba(0, 0, 0, 0)'
      while (node) {
        const color = getComputedStyle(node).backgroundColor
        if (color && color !== 'transparent' && !/rgba\(0, 0, 0, 0\)/.test(color)) {
          background = color
          break
        }
        node = node.parentElement
      }
      return { selector, color: getComputedStyle(element).color, background }
    }),
    ['.home-hero__title', '.home-hero__lede', '.home-hero__actions .btn--primary', '.site-footer__motto'],
  )
  for (const pair of colors) {
    assert.ok(!pair.missing, `missing contrast target ${pair.selector}`)
    assert.ok(contrastRatio(pair.color, pair.background) >= 4.5, `${pair.selector}: contrast below 4.5 (${pair.color} on ${pair.background})`)
  }
})

await step('键盘焦点可见（Tab 可达主按钮并出现描边）', async () => {
  await goto(desktop, '/')
  let active = null
  for (let i = 0; i < 24; i += 1) {
    await desktop.keyboard.press('Tab')
    active = await desktop.evaluate(() => {
      const element = document.activeElement
      const style = getComputedStyle(element)
      return {
        className: String(element.className || ''),
        text: (element.innerText || '').trim().slice(0, 20),
        focusVisible: element.matches(':focus-visible'),
        outlineStyle: style.outlineStyle,
        outlineWidth: parseFloat(style.outlineWidth),
      }
    })
    if (active.className.includes('btn--primary')) break
  }
  assert.ok(active?.className.includes('btn--primary'), `Tab never reached the primary hero button (last: ${JSON.stringify(active)})`)
  assert.equal(active.focusVisible, true)
  assert.notEqual(active.outlineStyle, 'none')
  assert.ok(active.outlineWidth >= 2, `outline width ${active.outlineWidth}`)
})

await step('深浅主题切换、刷新后保持并可还原', async () => {
  await goto(desktop, '/')
  await setTheme(desktop, 'dark')
  assert.equal(await desktop.evaluate(() => localStorage.getItem('vitepress-theme-appearance')), 'dark')
  assert.equal(await desktop.locator('.VPNavBarAppearance .VPSwitchAppearance').getAttribute('aria-checked'), 'true')
  await desktop.reload({ waitUntil: 'networkidle' })
  assert.ok(await desktop.evaluate(() => document.documentElement.classList.contains('dark')), 'dark preference should survive reload')
  await capture(desktop, 'home-desktop-dark')
  await setTheme(desktop, 'light')
  assert.ok(await desktop.evaluate(() => !document.documentElement.classList.contains('dark')))
  // 系统本身是亮色时，VitePress 第二次切换会回到 auto（等效亮色），而不是硬写 light。
  assert.ok(['auto', 'light'].includes(await desktop.evaluate(() => localStorage.getItem('vitepress-theme-appearance'))))
})

await step('笔记页：标签筛选、数量、空态切换与文章链接', async () => {
  await goto(desktop, '/notes/')
  assert.equal(norm(await desktop.locator('.page-head__title').innerText()), '笔记')
  assert.equal(await desktop.locator('.archive__entry').count(), 3)
  const titles = () => desktop.locator('.archive__title').allInnerTexts().then((items) => items.map(norm))
  assert.deepEqual(await titles(), ['为什么我开始写学习手记', '写给自己的排错清单', '把 Git 提交写成给未来的留言'])

  const chip = (label) => desktop.locator('.filter__chip').filter({ hasText: label }).first()
  await chip('方法').click()
  assert.equal(await chip('方法').getAttribute('aria-pressed'), 'true')
  assert.equal(await desktop.locator('.archive__entry').count(), 2)
  assert.deepEqual(await titles(), ['为什么我开始写学习手记', '写给自己的排错清单'])
  assert.match(norm(await desktop.locator('.archive__status').innerText()), /标签「方法」下共有 2 篇/)

  await chip('方法').click() // 再次点击同一标签 = 取消筛选
  assert.equal(await desktop.locator('.archive__entry').count(), 3)
  await chip('排错').click()
  assert.deepEqual(await titles(), ['写给自己的排错清单'])
  assert.equal(await desktop.locator('.archive__entry').count(), 1)
  await chip('全部').click()
  assert.equal(await desktop.locator('.archive__entry').count(), 3)
  assert.equal(await chip('全部').getAttribute('aria-pressed'), 'true')
})

await step('文章页：返回列表、示例提示、标题、表格与强调', async () => {
  await goto(desktop, '/notes/debugging-checklist')
  assert.equal(norm(await desktop.locator('.vp-doc h1').innerText()), '写给自己的排错清单')
  assert.equal(await desktop.locator('.doc-head__back').getAttribute('href'), '/notes/')
  assert.ok(await desktop.locator('.sample-banner').isVisible())
  assert.match(norm(await desktop.locator('.doc-head').innerText()), /返回笔记列表/)
  assert.ok((await desktop.locator('.vp-doc h2').count()) >= 3)
  assert.ok((await desktop.locator('.vp-doc table').count()) >= 1, 'the debugging note includes a symptom table')
  assert.ok((await desktop.locator('.vp-doc table tbody tr').count()) >= 4)
  assert.ok((await desktop.locator('.vp-doc strong').count()) >= 1)
  assert.ok((await desktop.locator('.vp-doc li').count()) >= 5)
  assert.ok(await desktop.locator('.site-footer').isVisible())
  await desktop.locator('.doc-head__back').click()
  await desktop.waitForURL('**/notes/')
  assert.equal(norm(await desktop.locator('.page-head__title').innerText()), '笔记')
})

await step('脚本页：卡片数量、标签筛选与卡片跳转', async () => {
  await goto(desktop, '/scripts/')
  assert.equal(await desktop.locator('.script-card').count(), 2)
  const cardTitles = () => desktop.locator('.script-card__title').allInnerTexts().then((items) => items.map(norm))
  assert.deepEqual(await cardTitles(), ['批量重命名：先预览，再动手', '统计 Markdown 字数与阅读时长'])

  const chip = (label) => desktop.locator('.filter__chip').filter({ hasText: label }).first()
  await chip('效率').click()
  assert.deepEqual(await cardTitles(), ['批量重命名：先预览，再动手'])
  assert.equal(await desktop.locator('.script-card').count(), 1)
  assert.match(norm(await desktop.locator('.archive__status').innerText()), /标签「效率」下共有 1 个脚本/)
  await chip('效率').click()
  assert.equal(await desktop.locator('.script-card').count(), 2)

  await chip('Python').click()
  assert.equal(await desktop.locator('.script-card').count(), 2)
  await chip('全部').click()
  await desktop.locator('.script-card').first().click()
  await desktop.waitForURL('**/scripts/batch-rename')
  assert.match(norm(await desktop.locator('.vp-doc h1').innerText()), /批量重命名/)
})

await step('脚本正文：行号、暗色语法高亮与复制按钮可用', async () => {
  await goto(desktop, '/scripts/batch-rename')
  const pythonBlock = desktop.locator(".vp-doc div[class*='language-python']").first()
  await pythonBlock.scrollIntoViewIfNeeded()
  assert.ok(await pythonBlock.isVisible())
  assert.equal(await pythonBlock.locator('.line-numbers-wrapper').count(), 1)
  const lines = await pythonBlock.locator('.line').count()
  assert.ok(lines >= 30, `expected full script with many lines, got ${lines}`)
  const source = await pythonBlock.locator('.line').allInnerTexts()
  assert.match(source.join('\n'), /def build_plan\(/, 'Python source should be rendered intact')

  const copy = pythonBlock.locator('button.copy').first()
  await copy.click({ force: true })
  await desktop.waitForFunction(
    () => document.querySelector("div[class*='language-python'] button.copy")?.classList.contains('copied'),
    null,
    { timeout: 4000 },
  )
  const clipboard = await desktop.evaluate(() => navigator.clipboard.readText())
  assert.ok(clipboard.trimStart().startsWith('#!/usr/bin/env python3'), `clipboard did not get the script: ${clipboard.slice(0, 60)}`)
  assert.match(clipboard, /def main\(argv: list\[str\] \| None = None\) -> int:/)
})

await step('本地搜索：中文「排错」命中笔记并可跳转', async () => {
  await goto(desktop, '/')
  await desktop.locator('button.DocSearch-Button').click()
  const input = desktop.locator('.VPLocalSearchBox input.search-input')
  await input.waitFor({ state: 'visible' })
  assert.equal(await input.getAttribute('placeholder'), '搜索手记')
  await input.fill('排错')
  const first = desktop.locator('.VPLocalSearchBox .result').first()
  await first.waitFor({ state: 'visible', timeout: 6000 })
  assert.match(norm(await first.innerText()), /写给自己的排错清单/)
  assert.match(await first.getAttribute('href'), /^\/notes\/debugging-checklist#/)
  await first.click()
  await desktop.waitForURL('**/notes/debugging-checklist**')
  assert.equal(norm(await desktop.locator('.vp-doc h1').innerText()), '写给自己的排错清单')
})

await step('本地搜索：英文「Python」同时命中两个脚本，Esc 可关闭', async () => {
  await desktop.keyboard.press('Control+k')
  const input = desktop.locator('.VPLocalSearchBox input.search-input')
  await input.waitFor({ state: 'visible' })
  await input.fill('Python')
  await desktop.locator('.VPLocalSearchBox .result').first().waitFor({ state: 'visible', timeout: 6000 })
  assert.equal(await desktop.locator('.VPLocalSearchBox .no-results').count(), 0)
  const hrefs = await desktop.locator('.VPLocalSearchBox .result').evaluateAll((items) => items.map((item) => item.getAttribute('href')))
  assert.ok(hrefs.some((href) => href?.startsWith('/scripts/markdown-word-count')), `missing Markdown script in ${JSON.stringify(hrefs)}`)
  assert.ok(hrefs.some((href) => href?.startsWith('/scripts/batch-rename')), `missing rename script in ${JSON.stringify(hrefs)}`)
  await desktop.keyboard.press('Escape')
  await desktop.locator('.VPLocalSearchBox').waitFor({ state: 'detached' })
})

await step('404 页面：自定义插画、返回入口与首页按钮', async () => {
  await goto(desktop, '/missing-page', 404)
  assert.equal(norm(await desktop.locator('.not-found__number').innerText()), '404')
  assert.match(norm(await desktop.locator('.not-found__title').innerText()), /这一页/)
  assert.equal(await desktop.locator('.not-found__actions .btn').count(), 2)
  await desktop.locator('.not-found__actions .btn--primary').click()
  await desktop.waitForURL(`${BASE_URL}/`)
  await desktop.locator('.home-hero').waitFor({ state: 'visible' })
  assert.ok(await desktop.locator('.home-hero__title').isVisible())
})

await step('桌面全页截图（亮色 + 暗色首页）与无横向溢出', async () => {
  await setTheme(desktop, 'light')
  const pages = [
    ['/notes/', 'notes-desktop'],
    ['/scripts/', 'scripts-desktop'],
    ['/about', 'about-desktop'],
    ['/notes/why-keep-a-learning-log', 'note-desktop'],
    ['/scripts/batch-rename', 'script-desktop'],
    ['/', 'home-desktop'],
  ]
  for (const [path, name] of pages) {
    await goto(desktop, path)
    await assertNoOverflow(desktop, name)
    await capture(desktop, name)
  }
  await goto(desktop, '/missing-page', 404)
  await capture(desktop, '404-desktop')
})

await step('桌面端无控制台错误或运行时异常', async () => {
  assert.deepEqual(desktopPageErrors, [])
  assert.deepEqual(desktopConsole, [])
})

// ============================================================
// Mobile (390 × 844)
// ============================================================
const mobileConsole = []
const mobilePageErrors = []
const mobileContext = await browser.newContext({
  viewport: MOBILE,
  colorScheme: 'light',
  locale: 'zh-CN',
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
})
const mobile = await newPage(mobileContext, mobileConsole, mobilePageErrors)

await step('移动端：汉堡菜单可展开、显示四个入口并跳转到笔记', async () => {
  await goto(mobile, '/')
  await assertNoOverflow(mobile, 'home mobile')
  assert.ok(await mobile.locator('.VPNavBarHamburger').isVisible())
  await mobile.locator('.VPNavBarHamburger').click()
  await mobile.locator('.VPNavScreen').waitFor({ state: 'visible' })
  const labels = await mobile.locator('.VPNavScreenMenuLink').allInnerTexts()
  assert.deepEqual(labels.map(norm), ['首页', '笔记', '脚本', '关于'])
  await mobile.locator('.VPNavScreenMenuLink').filter({ hasText: '笔记' }).click()
  await mobile.waitForURL('**/notes/')
  await mobile.locator('.archive__entry').first().waitFor({ state: 'visible' })
  assert.equal(await mobile.locator('.archive__entry').count(), 3)
})

await step('移动端：搜索按钮与中文查询可用', async () => {
  await goto(mobile, '/')
  await mobile.locator('button.DocSearch-Button').click()
  const input = mobile.locator('.VPLocalSearchBox input.search-input')
  await input.waitFor({ state: 'visible' })
  await input.fill('学习手记')
  const first = mobile.locator('.VPLocalSearchBox .result').first()
  await first.waitFor({ state: 'visible', timeout: 6000 })
  assert.match(norm(await first.innerText()), /为什么我开始写学习手记/)
  await mobile.keyboard.press('Escape')
  await mobile.locator('.VPLocalSearchBox').waitFor({ state: 'detached' })
})

await step('移动端：文章标题、返回条、代码块不撑破视口', async () => {
  for (const [path, heading] of [
    ['/notes/why-keep-a-learning-log', '为什么我开始写学习手记'],
    ['/scripts/batch-rename', '批量重命名：先预览，再动手'],
    ['/about', '关于'],
  ]) {
    await goto(mobile, path)
    await assertNoOverflow(mobile, path)
    if (path === '/about') assert.ok(await mobile.locator('.about-grid').isVisible())
    else assert.equal(norm(await mobile.locator('.vp-doc h1').innerText()), heading)
  }
  assert.ok(await mobile.locator('.doc-head__back').count() === 0, 'about page should not render an article back button')
})

await step('移动端全页截图（亮色各页 + 暗色首页）', async () => {
  await setTheme(mobile, 'light')
  const pages = [
    ['/notes/', 'notes-mobile'],
    ['/scripts/', 'scripts-mobile'],
    ['/about', 'about-mobile'],
    ['/notes/why-keep-a-learning-log', 'note-mobile'],
    ['/scripts/batch-rename', 'script-mobile'],
    ['/', 'home-mobile'],
  ]
  for (const [path, name] of pages) {
    await goto(mobile, path)
    await assertNoOverflow(mobile, name)
    await capture(mobile, name)
  }
  await setTheme(mobile, 'dark')
  await capture(mobile, 'home-mobile-dark')
  await setTheme(mobile, 'light')
  await goto(mobile, '/missing-page', 404)
  await assertNoOverflow(mobile, '404-mobile')
  await capture(mobile, '404-mobile')
})

await step('移动端无运行时异常或非预期控制台错误', async () => {
  assert.deepEqual(mobilePageErrors, [])
  assert.deepEqual(mobileConsole, [])
})

// ============================================================
// Reduced motion
// ============================================================
await step('开启「减少动态效果」时过渡动画被关闭', async () => {
  const context = await browser.newContext({ viewport: DESKTOP, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
  const motion = await page.evaluate(() => {
    const button = document.querySelector('.home-hero__actions .btn--primary')
    const note = document.querySelector('.note-teaser')
    const toMs = (value) => {
      const trimmed = value.split(',')[0].trim()
      return trimmed.endsWith('ms') ? parseFloat(trimmed) : parseFloat(trimmed) * 1000
    }
    return {
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      buttonTransitionMs: toMs(getComputedStyle(button).transitionDuration),
      noteTransitionMs: toMs(getComputedStyle(note).transitionDuration),
    }
  })
  assert.equal(motion.scrollBehavior, 'auto')
  assert.ok(motion.buttonTransitionMs <= 0.01, `button transition not reduced: ${motion.buttonTransitionMs}ms`)
  assert.ok(motion.noteTransitionMs <= 0.01, `note transition not reduced: ${motion.noteTransitionMs}ms`)
  await context.close()
})

await browser.close()

console.log(`\n${failed.length ? '✗' : '✓'} UI checks: ${passed.length} passed, ${failed.length} failed`)
console.log(`  screenshots: ${shotsDir}`)
if (failed.length) {
  for (const failure of failed) console.error(`  - ${failure.name}`)
  process.exit(1)
}
