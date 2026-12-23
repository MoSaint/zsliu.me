<script setup lang="ts">
import { withBase } from 'vitepress'
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <div class="site-footer__brand">
        <span class="site-footer__mark" aria-hidden="true">记</span>
        <div>
          <p class="site-footer__name">zsliu.me</p>
          <p class="site-footer__motto">写点代码，记点心得。</p>
        </div>
      </div>
      <nav class="site-footer__nav" aria-label="页脚导航">
        <a :href="withBase('/notes/')">笔记</a>
        <a :href="withBase('/scripts/')">脚本</a>
        <a :href="withBase('/about')">关于</a>
        <a href="https://github.com/MoSaint" target="_blank" rel="noopener noreferrer">GitHub</a>
      </nav>
      <div class="site-footer__meta">
        <p>© {{ new Date().getFullYear() }} zsliu · 保持好奇，慢慢记录</p>
        <p class="site-footer__build">用 VitePress 手动搭建 · 托管于 GitHub Pages</p>
      </div>
    </div>
  </footer>
</template>
