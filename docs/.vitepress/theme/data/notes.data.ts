import { createContentLoader } from 'vitepress'
import {
  normalizeDate,
  normalizeTags,
  readingMinutes,
  sortByDateDesc,
} from '../lib/content.mjs'

export interface NoteEntry {
  url: string
  title: string
  description: string
  date: string
  tags: string[]
  sample: boolean
  readingMinutes: number
}

export default createContentLoader('notes/*.md', {
  includeSrc: true,
  render: false,
  transform(raw): NoteEntry[] {
    const entries = raw
      .filter((item) => item.url !== '/notes/' && item.frontmatter.date)
      .map((item) => {
        const fm = item.frontmatter
        return {
          url: item.url.replace(/\.html$/, ''),
          title: fm.title || '未命名笔记',
          description: fm.description || '',
          date: normalizeDate(fm.date),
          tags: normalizeTags(fm.tags),
          sample: fm.sample === true,
          readingMinutes: readingMinutes(item.src || ''),
        }
      })
    return sortByDateDesc(entries)
  },
})
