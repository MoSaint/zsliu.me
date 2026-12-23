import { createContentLoader } from 'vitepress'
import {
  normalizeDate,
  normalizeTags,
  readingMinutes,
  sortByDateDesc,
} from '../lib/content.mjs'

export interface ScriptEntry {
  url: string
  title: string
  description: string
  date: string
  tags: string[]
  sample: boolean
  language: string
  readingMinutes: number
}

export default createContentLoader('scripts/*.md', {
  includeSrc: true,
  render: false,
  transform(raw): ScriptEntry[] {
    const entries = raw
      .filter((item) => item.url !== '/scripts/' && item.frontmatter.date)
      .map((item) => {
        const fm = item.frontmatter
        return {
          url: item.url.replace(/\.html$/, ''),
          title: fm.title || '未命名脚本',
          description: fm.description || '',
          date: normalizeDate(fm.date),
          tags: normalizeTags(fm.tags),
          sample: fm.sample === true,
          language: fm.language || 'Script',
          readingMinutes: readingMinutes(item.src || ''),
        }
      })
    return sortByDateDesc(entries)
  },
})
