---
layout: page
pageClass: scripts-route
title: 脚本
description: zsliu 的小脚本合集：解决日常小问题的工具，每个都带完整源码、用法和可复现的测试。
---

<script setup lang="ts">
import PageHeader from '../.vitepress/theme/components/PageHeader.vue'
import ScriptList from '../.vitepress/theme/components/ScriptList.vue'
import { data as scripts } from '../.vitepress/theme/data/scripts.data'
</script>

<div class="page-shell index-page">
  <PageHeader
    index="02"
    eyebrow="Scripts / 脚本"
    title="脚本"
    description="解决日常小问题的工具。每个脚本都附带可以直接复制运行的完整源码，先讲怎么用，再讲为什么这样写。"
  >
    <p class="page-head__hint">
      <span class="page-head__hint-dot" aria-hidden="true"></span>
      共 {{ scripts.length }} 个脚本 · 全部开源
    </p>
  </PageHeader>

  <ScriptList :items="scripts" />

  <aside class="index-tip">
    <span class="index-tip__mark" aria-hidden="true">⌘</span>
    <p>
      <strong>关于这些脚本</strong>
      它们都短小、只用标准库，并在仓库里配有自动化测试。目前的两篇是示例内容，之后会慢慢换成真正顺手的小工具。
    </p>
  </aside>
</div>
