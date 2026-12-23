<script setup lang="ts">
import { withBase } from 'vitepress'
</script>

<template>
  <main class="not-found">
    <p class="not-found__kicker">404 / Lost in the notes</p>
    <p class="not-found__number" aria-hidden="true">404</p>
    <h1 class="not-found__title">这一页，好像还没写。</h1>
    <p class="not-found__text">
      可能是链接写错了，也可能是这篇手记还在草稿本里。不妨回首页，从最近的笔记开始翻。
    </p>
    <div class="not-found__actions">
      <a class="btn btn--primary" :href="withBase('/')">回到首页 <span aria-hidden="true">→</span></a>
      <a class="btn btn--ghost" :href="withBase('/notes/')">翻翻笔记</a>
    </div>
  </main>
</template>
