import test from 'node:test'
import assert from 'node:assert/strict'
import {
  collectTags,
  countReadable,
  dayOf,
  formatDate,
  formatMonth,
  normalizeDate,
  normalizeTags,
  readingMinutes,
  sortByDateDesc,
  yearOf,
} from '../docs/.vitepress/theme/lib/content.mjs'

test('normalizeDate accepts date strings and Date objects, rejects impossible dates', () => {
  assert.equal(normalizeDate('2026-12-20'), '2026-12-20')
  assert.equal(normalizeDate('2026-12-20T08:00:00+08:00'), '2026-12-20')
  assert.equal(normalizeDate(new Date('2026-03-05T00:00:00Z')), '2026-03-05')
  assert.throws(() => normalizeDate('2026-02-30'), /Invalid date/)
  assert.throws(() => normalizeDate('2026-13-01'), /Invalid date/)
  assert.throws(() => normalizeDate('December 20'), /Invalid date/)
  assert.throws(() => normalizeDate(new Date('nope')), /Invalid date/)
  assert.throws(() => normalizeDate(undefined), /Invalid date/)
})

test('reading time ignores fenced code, inline code and markup', () => {
  const prose = '学习笔记 '.repeat(80) // 320 CJK chars → ceil(320 / 300) = 2
  const code = '\n```python\n' + 'print("lots of code")\n'.repeat(200) + '```\n'
  assert.deepEqual(countReadable(prose + code), { cjk: 320, latin: 0 })
  assert.equal(readingMinutes(prose + code), 2)
  assert.equal(readingMinutes('hello world ' + 'word '.repeat(150)), 1)
  assert.equal(readingMinutes('hello world ' + 'word '.repeat(201)), 2)
  assert.equal(readingMinutes(''), 1)
})

test('mixed Chinese and English reading time adds both rates', () => {
  // 150 CJK = 0.5 min, 100 Latin words = 0.5 min, total 1.0 → 1
  const text = '汉'.repeat(150) + ' ' + 'code '.repeat(100)
  assert.deepEqual(countReadable(text), { cjk: 150, latin: 100 })
  assert.equal(readingMinutes(text), 1)
  // 151 CJK = 0.5034 + 100 Latin = 0.5 → 1.0034 → 2
  assert.equal(readingMinutes('汉'.repeat(151) + ' ' + 'code '.repeat(100)), 2)
})

test('links keep their visible label, images and HTML tags are removed', () => {
  const text = '读一读 [手记](https://example.com) ![图](x.png) <Badge text="示例" /> 吧'
  // 读一读 + 手记 + 吧 = 6 个汉字；链接地址、图片、HTML 标签都不计入
  assert.deepEqual(countReadable(text), { cjk: 6, latin: 0 })
})

test('sortByDateDesc does not mutate input and is stable for equal dates', () => {
  const input = [
    { id: 'old', date: '2025-01-01' },
    { id: 'a', date: '2026-12-20' },
    { id: 'b', date: '2026-12-20' },
    { id: 'new', date: '2026-12-24' },
  ]
  const snapshot = input.map((item) => ({ ...item }))
  assert.deepEqual(sortByDateDesc(input).map((item) => item.id), ['new', 'a', 'b', 'old'])
  assert.deepEqual(input, snapshot)
  assert.notEqual(sortByDateDesc(input), input)
})

test('collectTags counts unique tags per entry and orders by frequency then name', () => {
  const tags = collectTags([
    { tags: ['Python', '效率', 'Python', ' '] },
    { tags: ['效率', 'Git'] },
    { tags: 'not-an-array' },
    {},
  ])
  assert.deepEqual(tags, [
    { name: '效率', count: 2 },
    { name: 'Python', count: 1 },
    { name: 'Git', count: 1 },
  ].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN')))
})

test('normalizeTags deduplicates arrays and strings', () => {
  assert.deepEqual(normalizeTags([' Git ', 'Git', 'Python', '']), ['Git', 'Python'])
  assert.deepEqual(normalizeTags('效率，Python, 效率'), ['效率', 'Python'])
  assert.deepEqual(normalizeTags(undefined), [])
})

test('date formatters are deterministic', () => {
  const date = '2026-03-05'
  assert.equal(formatDate(date), '2026.03.05')
  assert.equal(formatMonth(date), '3 月')
  assert.equal(yearOf(date), '2026')
  assert.equal(dayOf(date), '05')
})
