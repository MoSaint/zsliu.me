<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { collectTags, dayOf, formatMonth, yearOf } from '../lib/content.mjs'

interface NoteItem {
  url: string
  title: string
  description: string
  date: string
  tags: string[]
  sample: boolean
  readingMinutes: number
}

const props = withDefaults(
  defineProps<{
    items: NoteItem[]
    showFilters?: boolean
  }>(),
  { showFilters: true },
)

const activeTag = ref('')
const tags = computed(() => collectTags(props.items))
const filtered = computed(() =>
  activeTag.value
    ? props.items.filter((item) => item.tags.includes(activeTag.value))
    : props.items,
)

const grouped = computed(() => {
  const groups: { year: string; items: NoteItem[] }[] = []
  for (const item of filtered.value) {
    const year = yearOf(item.date)
    const last = groups[groups.length - 1]
    if (last && last.year === year) last.items.push(item)
    else groups.push({ year, items: [item] })
  }
  return groups
})

function toggleTag(tag: string) {
  activeTag.value = activeTag.value === tag ? '' : tag
}
</script>

<template>
  <div class="archive">
    <div
      v-if="showFilters && tags.length"
      class="filter"
      role="group"
      aria-label="按标签筛选笔记"
    >
      <button
        type="button"
        class="filter__chip"
        :class="{ 'is-active': activeTag === '' }"
        :aria-pressed="activeTag === ''"
        @click="activeTag = ''"
      >
        全部
        <span class="filter__count">{{ items.length }}</span>
      </button>
      <button
        v-for="tag in tags"
        :key="tag.name"
        type="button"
        class="filter__chip"
        :class="{ 'is-active': activeTag === tag.name }"
        :aria-pressed="activeTag === tag.name"
        @click="toggleTag(tag.name)"
      >
        {{ tag.name }}
        <span class="filter__count">{{ tag.count }}</span>
      </button>
    </div>

    <p class="archive__status" aria-live="polite">
      <template v-if="activeTag">
        标签「{{ activeTag }}」下共有 {{ filtered.length }} 篇
      </template>
      <template v-else>共 {{ items.length }} 篇 · 按时间倒序</template>
    </p>

    <div v-for="group in grouped" :key="group.year" class="archive__year">
      <div class="archive__year-head">
        <span class="archive__year-label">{{ group.year }}</span>
        <span class="archive__year-line" aria-hidden="true"></span>
        <span class="archive__year-count">{{ group.items.length }} 篇</span>
      </div>

      <ol class="archive__list">
        <li v-for="item in group.items" :key="item.url" class="archive__entry">
          <a class="archive__link" :href="withBase(item.url)">
            <span class="archive__date" aria-hidden="true">
              <span class="archive__day">{{ dayOf(item.date) }}</span>
              <span class="archive__month">{{ formatMonth(item.date) }}</span>
            </span>
            <span class="archive__body">
              <span class="archive__title-row">
                <span class="archive__title">{{ item.title }}</span>
                <span v-if="item.sample" class="pill pill--sample">示例</span>
              </span>
              <span class="archive__desc">{{ item.description }}</span>
              <span class="archive__meta">
                <span v-for="tag in item.tags" :key="tag" class="tag">#{{ tag }}</span>
                <span class="archive__read">约 {{ item.readingMinutes }} 分钟</span>
              </span>
            </span>
            <span class="archive__arrow" aria-hidden="true">↗</span>
          </a>
        </li>
      </ol>
    </div>

    <div v-if="!filtered.length" class="empty-state">
      <p class="empty-state__title">这个标签下还没有笔记。</p>
      <button type="button" class="text-button" @click="activeTag = ''">查看全部笔记</button>
    </div>
  </div>
</template>
