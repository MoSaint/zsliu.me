<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import SampleBanner from './SampleBanner.vue'

const { frontmatter, page } = useData()

const section = computed(() => {
  const relative = page.value.relativePath
  if (relative.startsWith('notes/')) {
    return { href: '/notes/', label: '笔记', kicker: 'Note' }
  }
  if (relative.startsWith('scripts/')) {
    return { href: '/scripts/', label: '脚本', kicker: 'Script' }
  }
  return null
})

const kicker = computed(() => {
  if (section.value) return section.value.kicker
  if (page.value.relativePath === 'about.md') return 'About'
  return ''
})
</script>

<template>
  <div v-if="section || kicker" class="doc-head">
    <div v-if="section" class="doc-head__row">
      <a class="doc-head__back" :href="withBase(section.href)">
        <span aria-hidden="true">←</span> 返回{{ section.label }}列表
      </a>
      <span class="doc-head__kicker">{{ section.kicker }} / 手记</span>
    </div>
    <p v-else class="doc-head__kicker">{{ kicker }}</p>
    <SampleBanner v-if="frontmatter.sample === true" />
  </div>
</template>
