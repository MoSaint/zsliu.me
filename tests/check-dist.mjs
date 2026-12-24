// Static-site contract checks for docs/.vitepress/dist.
// Run after `pnpm docs:build` with `pnpm test:dist`.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const distDir = join(rootDir, 'docs/.vitepress/dist')
const site = 'https://zsliu.me'
let passed = 0

function check(name, fn) {
  try {
    fn()
    passed += 1
    console.log(`  ok  ${name}`)
  } catch (error) {
    console.error(`FAIL  ${name}`)
    throw error
  }
}

function read(rel) {
  return readFileSync(join(distDir, rel), 'utf8')
}

function walk(dir, predicate, output = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) walk(full, predicate, output)
    else if (predicate(entry.name)) output.push(full)
  }
  return output
}

function htmlToUrl(rel) {
  if (rel === 'index.html') return '/'
  if (rel === '404.html') return '/404.html'
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`
  return `/${rel.replace(/\.html$/, '')}`
}

assert.ok(existsSync(distDir), 'dist not found — run `pnpm docs:build` first')
console.log('Checking built static site…')

check('CNAME points at the custom domain', () => {
  assert.equal(read('CNAME').trim(), 'zsliu.me')
})

const htmlFiles = walk(distDir, (name) => name.endsWith('.html'))
  .map((full) => full.slice(distDir.length + 1).replaceAll('\\', '/'))
  .sort()

check('every core page and every markdown article was rendered', () => {
  for (const required of ['index.html', '404.html', 'about.html', 'notes/index.html', 'scripts/index.html']) {
    assert.ok(htmlFiles.includes(required), `missing rendered page: ${required}`)
  }
  for (const [section, dir] of [['notes', 'docs/notes'], ['scripts', 'docs/scripts']]) {
    const docs = readdirSync(join(rootDir, dir), { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'index.md')
    assert.ok(docs.length > 0, `no articles found in ${dir}`)
    for (const doc of docs) {
      const slug = doc.name.replace(/\.md$/, '')
      assert.ok(htmlFiles.includes(`${section}/${slug}.html`), `missing rendered page for ${dir}/${doc.name}`)
    }
  }
  assert.ok(htmlFiles.every((file) => !file.includes('superpowers')), 'design/plan notes leaked into dist')
})

check('all pages declare zh-CN, description, title and mobile viewport', () => {
  for (const file of htmlFiles) {
    const html = read(file)
    assert.match(html, /<html lang="zh-CN"/, `${file}: missing lang`)
    assert.match(html, /<meta name="viewport" content="width=device-width,initial-scale=1"/, `${file}: missing viewport`)
    // VitePress generates a generic "Not Found" description for 404.html; it is
    // excluded from the index by robots noindex instead of being treated as content.
    if (file === '404.html') continue
    assert.match(html, /<meta name="description" content="[^"]{20,}"/, `${file}: missing description`)
    assert.match(html, /<title>[^<]*zsliu\.me<\/title>/, `${file}: missing branded title`)
  }
  assert.match(read('404.html'), /<meta name="robots" content="noindex">/, '404 must opt out of indexing')
})

check('canonical URLs are absolute and 404 stays out of the index', () => {
  for (const file of htmlFiles) {
    const html = read(file)
    const expected = htmlToUrl(file)
    if (file === '404.html') {
      assert.doesNotMatch(html, /rel="canonical"/, '404 must not declare a canonical URL')
      assert.match(html, /<meta name="robots" content="noindex">/, '404 must opt out of indexing')
      continue
    }
    const match = html.match(/<link rel="canonical" href="([^"]+)"/)
    assert.ok(match, `${file}: missing canonical link`)
    assert.equal(match[1], `${site}${expected}`, `${file}: canonical URL mismatch`)
  }
})

check('robots.txt allows crawling and advertises the sitemap', () => {
  const robots = read('robots.txt')
  assert.match(robots, /User-agent: \*/i)
  assert.match(robots, /Allow: \//i)
  assert.match(robots, new RegExp(`Sitemap: ${site}/sitemap\\.xml`))
})

check('sitemap lists every canonical page with no duplicates', () => {
  const sitemap = read('sitemap.xml')
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  const expected = htmlFiles.filter((file) => file !== '404.html').map((file) => `${site}${htmlToUrl(file)}`)
  assert.equal(new Set(locs).size, locs.length, 'duplicate sitemap entries')
  assert.deepEqual([...locs].sort(), expected.sort())
  assert.ok(!locs.some((loc) => loc.includes('404')), '404 must not appear in sitemap')
})

check('favicons, brand marks, fonts and hydration assets exist', () => {
  for (const rel of ['favicon.svg', 'logo.svg']) {
    assert.match(read(rel), /<svg[\s>]/, `${rel}: not an SVG`)
  }
  for (const file of htmlFiles) {
    const html = read(file)
    const refs = [...html.matchAll(/(?:href|src)="(\/assets\/[^"?#]+)"/g)].map((m) => m[1])
    assert.ok(refs.length > 0, `${file}: no built asset references`)
    for (const ref of refs) assert.ok(existsSync(join(distDir, ref)), `${file}: missing asset ${ref}`)
  }
  const assets = readdirSync(join(distDir, 'assets'))
  assert.ok(assets.some((name) => /^style\..*\.css$/.test(name)), 'theme stylesheet was not emitted')
  assert.ok(assets.some((name) => /^app\..*\.js$/.test(name)), 'app bundle was not emitted')
  const fonts = walk(join(distDir, 'assets'), (name) => name.endsWith('.woff2'))
  assert.ok(fonts.length >= 10, 'self-hosted font subsets were not emitted')
})

check('local search index covers notes and scripts in both languages', () => {
  const searchDir = join(distDir, 'assets/chunks')
  const indexFiles = readdirSync(searchDir).filter((name) => /^@localSearchIndexroot\..*\.js$/.test(name))
  assert.ok(indexFiles.length > 0, 'local search index chunk missing')
  const index = read(`assets/chunks/${indexFiles[0]}`)
  assert.match(index, /documentCount/)
  for (const route of ['/notes/why-keep-a-learning-log', '/notes/debugging-checklist', '/notes/write-good-commits']) {
    assert.ok(index.includes(route), `search index missing ${route}`)
  }
  assert.ok(index.includes('排错'), 'search index missing Chinese notes content')
  assert.ok(index.includes('batch-rename') || index.includes('批量重命名'), 'search index missing script content')
})

check('every local href/src in rendered HTML resolves to a file', () => {
  for (const file of htmlFiles) {
    const html = read(file)
    const refs = [...html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)].map((m) => m[1])
    for (const raw of refs) {
      const pathname = decodeURIComponent(raw)
      let target
      if (pathname === '/') target = 'index.html'
      else if (pathname.endsWith('/')) target = `${pathname.slice(1)}index.html`
      else if (extname(pathname)) target = pathname.slice(1)
      else target = `${pathname.slice(1)}.html`
      const full = join(distDir, target)
      assert.ok(existsSync(full), `${file}: broken local reference ${raw} → ${target}`)
      assert.ok(statSync(full).isFile(), `${file}: local reference is not a file: ${raw}`)
    }
  }
})

check('no localhost or dev-server origins leaked into the build', () => {
  const textFiles = [
    ...htmlFiles,
    'robots.txt',
    'sitemap.xml',
    ...walk(distDir, (name) => /^(CNAME|hashmap\.json|vp-icons\.css)$/.test(name)).map((full) =>
      full.slice(distDir.length + 1).replaceAll('\\', '/'),
    ),
  ]
  for (const file of textFiles) {
    assert.doesNotMatch(read(file), /(?:localhost|127\.0\.0\.1)/i, `${file}: dev origin leaked`)
  }
})

check('about page is an honest placeholder with only the confirmed GitHub link', () => {
  const about = read('about.html')
  assert.match(about, /占位简介（初稿）/, 'about page must label its placeholder introduction')
  assert.match(about, /https:\/\/github\.com\/MoSaint/, 'about page should link the confirmed GitHub account')
  for (const unconfirmed of ['湖南大学学生', '新浪微博', 'zsliu_share', 'weibo.com']) {
    assert.ok(!about.includes(unconfirmed), `about page contains unconfirmed personal detail: ${unconfirmed}`)
  }
})

console.log(`\n✓ dist checks passed (${passed}) — ${htmlFiles.length} HTML pages, ready for GitHub Pages.`)
