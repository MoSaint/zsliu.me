<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { collectTags } from '../lib/content.mjs'

interface ScriptItem {
  url: string
  title: string
  description: string
  date: string
  tags: string[]
  sample: boolean
  language: string
  readingMinutes: number
}

const props = defineProps<{
  items: ScriptItem[]
}>()

const activeTag = ref('')
const tags = computed(() => collectTags(props.items))
const filtered = computed(() =>
  activeTag.value
    ? props.items.filter((item) => item.tags.includes(activeTag.value))
    : props.items,
)

function toggleTag(tag: string) {
  activeTag.value = activeTag.value === tag ? '' : tag
}
</script>

<template>
  <div class="script-list">
    <div
      v-if="tags.length"
      class="filter"
      role="group"
      aria-label="按标签筛选脚本"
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
        标签「{{ activeTag }}」下共有 {{ filtered.length }} 个脚本
      </template>
      <template v-else>共 {{ items.length }} 个脚本 · 每个都附带可直接运行的完整代码</template>
    </p>

    <div class="script-grid">
      <a
        v-for="(item, index) in filtered"
        :key="item.url"
        class="script-card"
        :href="withBase(item.url)"
      >
        <span class="script-card__top">
          <span class="script-card__no" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="script-card__badges">
            <span v-if="item.sample" class="pill pill--sample">示例</span>
            <span class="script-card__lang">{{ item.language }}</span>
          </span>
        </span>
        <span class="script-card__body">
          <span class="script-card__title">{{ item.title }}</span>
          <span class="script-card__desc">{{ item.description }}</span>
        </span>
        <span class="script-card__foot">
          <span class="script-card__tags">
            <span v-for="tag in item.tags" :key="tag" class="tag">#{{ tag }}</span>
          </span>
          <span class="script-card__more">
            <span class="script-card__read">约 {{ item.readingMinutes }} 分钟</span>
            <span class="script-card__arrow" aria-hidden="true">→</span>
          </span>
        </span>
      </a>
    </div>

    <div v-if="!filtered.length" class="empty-state">
      <p class="empty-state__title">这个标签下还没有脚本。</p>
      <button type="button" class="text-button" @click="activeTag = ''">查看全部脚本</button>
    </div>
  </div>
</template>
