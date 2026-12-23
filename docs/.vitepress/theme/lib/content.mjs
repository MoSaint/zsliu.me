/**
 * Pure helpers shared by VitePress data loaders, theme components and Node tests.
 * Dates are normalised to YYYY-MM-DD strings so sorting never depends on time zones.
 */

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/
const CJK_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/g
const LATIN_WORD_RE = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g

/** Normalise a frontmatter date (string or Date) to YYYY-MM-DD, rejecting impossible dates. */
export function normalizeDate(value) {
  let candidate = ''
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) throw new TypeError(`Invalid date: ${String(value)}`)
    candidate = value.toISOString().slice(0, 10)
  } else if (typeof value === 'string') {
    const match = DATE_RE.exec(value.trim())
    if (!match) throw new TypeError(`Invalid date: ${value}`)
    candidate = `${match[1]}-${match[2]}-${match[3]}`
  } else {
    throw new TypeError(`Invalid date: ${String(value)}`)
  }
  const [year, month, day] = candidate.split('-').map(Number)
  const probe = new Date(Date.UTC(year, month - 1, day))
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new TypeError(`Invalid date: ${String(value)}`)
  }
  return candidate
}

/** Remove Markdown syntax and code so reading-time estimates reflect prose only. */
export function readableText(markdown) {
  return String(markdown ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>\n]+>/g, ' ')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, ' ')
    .replace(/[*_~]{1,3}/g, '')
}

/** Count CJK characters and Latin words (code excluded). */
export function countReadable(markdown) {
  const text = readableText(markdown)
  const cjk = (text.match(CJK_RE) || []).length
  const latin = (text.replace(CJK_RE, ' ').match(LATIN_WORD_RE) || []).length
  return { cjk, latin }
}

/** 300 CJK chars/min + 200 Latin words/min, rounded up, at least 1 minute. */
export function readingMinutes(markdown) {
  const { cjk, latin } = countReadable(markdown)
  return Math.max(1, Math.ceil(cjk / 300 + latin / 200))
}

/** Sort entries by date descending (stable for equal dates). */
export function sortByDateDesc(items) {
  return items
    .map((item, index) => ({ item, index, date: normalizeDate(item.date) }))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.index - b.index))
    .map(({ item }) => item)
}

/** Tag frequency, most frequent first, then Chinese-friendly alphabetical order. */
export function collectTags(items) {
  const counts = new Map()
  for (const item of items) {
    const tags = Array.isArray(item.tags) ? item.tags : []
    for (const raw of new Set(tags)) {
      const tag = String(raw).trim()
      if (!tag) continue
      counts.set(tag, (counts.get(tag) || 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'))
}

/** 2026-12-20 → 2026.12.20 */
export function formatDate(value) {
  return normalizeDate(value).replaceAll('-', '.')
}

/** 2026-12-20 → 12 月 */
export function formatMonth(value) {
  return `${Number(normalizeDate(value).slice(5, 7))} 月`
}

/** 2026-12-20 → 2026 */
export function yearOf(value) {
  return normalizeDate(value).slice(0, 4)
}

/** 2026-12-20 → 20 */
export function dayOf(value) {
  return normalizeDate(value).slice(8, 10)
}

/** Normalise a list of tag strings from frontmatter. */
export function normalizeTags(value) {
  if (Array.isArray(value)) {
    return [...new Set(value.map((tag) => String(tag).trim()).filter(Boolean))]
  }
  if (typeof value === 'string') {
    return [...new Set(value.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean))]
  }
  return []
}
