---
layout: page
pageClass: notes-route
title: 笔记
description: zsliu 的学习手记：学习方法、排错记录，还有一些仍在思考的问题。按时间倒序，可按标签筛选。
---

<script setup lang="ts">
import PageHeader from '../.vitepress/theme/components/PageHeader.vue'
import ArchiveList from '../.vitepress/theme/components/ArchiveList.vue'
import { data as notes } from '../.vitepress/theme/data/notes.data'
</script>

<div class="page-shell index-page">
  <PageHeader
    index="01"
    eyebrow="Notes / 手记"
    title="笔记"
    description="把学过的东西写下来，留给三个月后的自己。这里收录学习方法、排错记录，还有一些仍在思考的问题。"
  >
    <p class="page-head__hint">
      <span class="page-head__hint-dot" aria-hidden="true"></span>
      共 {{ notes.length }} 篇 · 持续更新
    </p>
  </PageHeader>

  <ArchiveList :items="notes" />

  <aside class="index-tip">
    <span class="index-tip__mark" aria-hidden="true">✎</span>
    <p>
      <strong>想添一篇新笔记？</strong>
      在仓库的 <code>docs/notes/</code> 里放一个新的 Markdown 文件，写清标题、日期、简介和标签，它就会自动出现在这里。
    </p>
  </aside>
</div>
