<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data as notes } from '../data/notes.data'
import { data as scripts } from '../data/scripts.data'
import { formatDate } from '../lib/content.mjs'
import NotebookArt from './NotebookArt.vue'

const latestNotes = computed(() => notes.slice(0, 3))
const sideNotes = computed(() => latestNotes.value.slice(1))
const featuredScripts = computed(() => scripts.slice(0, 2))

const stats = computed(() => {
  const totalMinutes =
    notes.reduce((sum, item) => sum + item.readingMinutes, 0) +
    scripts.reduce((sum, item) => sum + item.readingMinutes, 0)
  const uniqueTags = new Set([...notes, ...scripts].flatMap((item) => item.tags)).size
  return {
    notes: notes.length,
    scripts: scripts.length,
    minutes: totalMinutes,
    tags: uniqueTags,
  }
})
</script>

<template>
  <main class="home">
    <!-- 首屏 -->
    <section class="home-hero">
      <span class="home-hero__watermark" aria-hidden="true">记</span>
      <div class="home-wrap home-hero__inner">
        <div class="home-hero__copy">
          <p class="home-kicker">
            <span class="home-kicker__line" aria-hidden="true"></span>
            <span>zsliu's notebook</span>
            <span class="home-kicker__dot" aria-hidden="true">·</span>
            <span>公开手记本</span>
          </p>
          <h1 class="home-hero__title">
            把学会的，<br />
            <span class="home-hero__accent">写下来。</span>
          </h1>
          <p class="home-hero__lede">
            这里是我的公开手记本。收着小脚本、技术笔记，还有一路踩坑攒下的经验——先写下来，再慢慢弄懂。
          </p>
          <div class="home-hero__actions">
            <a class="btn btn--primary" :href="withBase('/notes/')">
              翻翻笔记 <span aria-hidden="true">→</span>
            </a>
            <a class="btn btn--ghost" :href="withBase('/scripts/')">
              看看脚本 <span aria-hidden="true">↗</span>
            </a>
          </div>
          <p class="home-hero__whisper">
            <span class="home-hero__whisper-arrow" aria-hidden="true">↙</span>
            慢慢来，比较快
          </p>
        </div>
        <div class="home-hero__art">
          <NotebookArt />
        </div>
      </div>
    </section>

    <!-- 手记概览 -->
    <section class="home-stats-band" aria-label="手记概览">
      <dl class="home-wrap home-stats">
        <div class="home-stats__item">
          <dt>手记</dt>
          <dd><strong>{{ stats.notes }}</strong><span>篇</span></dd>
          <p>写下来，才算真正想过</p>
        </div>
        <div class="home-stats__item">
          <dt>小脚本</dt>
          <dd><strong>{{ stats.scripts }}</strong><span>个</span></dd>
          <p>能跑，再附上完整用法</p>
        </div>
        <div class="home-stats__item">
          <dt>阅读时间</dt>
          <dd><strong>{{ stats.minutes }}</strong><span>分钟</span></dd>
          <p>大约一杯茶的时间</p>
        </div>
        <div class="home-stats__item">
          <dt>标签</dt>
          <dd><strong>{{ stats.tags }}</strong><span>个</span></dd>
          <p>正在慢慢长出脉络</p>
        </div>
      </dl>
    </section>

    <!-- 最近在写 -->
    <section class="home-section home-notes" aria-labelledby="home-notes-title">
      <div class="home-wrap">
        <header class="section-head">
          <div class="section-head__copy">
            <p class="section-kicker"><span>01</span> Recent notes</p>
            <h2 id="home-notes-title" class="section-title">最近在写</h2>
          </div>
          <a class="text-link" :href="withBase('/notes/')">
            全部笔记 <span aria-hidden="true">→</span>
          </a>
        </header>

        <div v-if="latestNotes.length" class="home-notes__grid">
          <a
            v-if="latestNotes[0]"
            class="note-teaser note-teaser--lead"
            :href="withBase(latestNotes[0].url)"
          >
            <span class="note-teaser__watermark" aria-hidden="true">记</span>
            <span class="note-teaser__meta">
              <span class="note-teaser__date">{{ formatDate(latestNotes[0].date) }}</span>
              <span class="note-teaser__sep" aria-hidden="true">/</span>
              <span>{{ latestNotes[0].tags.join(' · ') }}</span>
              <span v-if="latestNotes[0].sample" class="pill pill--on-red">示例</span>
            </span>
            <span class="note-teaser__title">{{ latestNotes[0].title }}</span>
            <span class="note-teaser__desc">{{ latestNotes[0].description }}</span>
            <span class="note-teaser__foot">
              <span class="note-teaser__read">约 {{ latestNotes[0].readingMinutes }} 分钟读完</span>
              <span class="note-teaser__arrow" aria-hidden="true">↗</span>
            </span>
          </a>

          <div v-if="sideNotes.length" class="home-notes__side">
            <a
              v-for="item in sideNotes"
              :key="item.url"
              class="note-teaser note-teaser--side"
              :href="withBase(item.url)"
            >
              <span class="note-teaser__meta">
                <span class="note-teaser__date">{{ formatDate(item.date) }}</span>
                <span class="note-teaser__sep" aria-hidden="true">/</span>
                <span>{{ item.tags.join(' · ') }}</span>
                <span v-if="item.sample" class="pill pill--sample">示例</span>
              </span>
              <span class="note-teaser__title">{{ item.title }}</span>
              <span class="note-teaser__desc">{{ item.description }}</span>
              <span class="note-teaser__foot">
                <span class="note-teaser__read">约 {{ item.readingMinutes }} 分钟读完</span>
                <span class="note-teaser__arrow" aria-hidden="true">→</span>
              </span>
            </a>
          </div>
        </div>

        <div v-else class="home-empty">
          <p>手记本还是空白的。第一篇文章，正在路上。</p>
        </div>
      </div>
    </section>

    <!-- 脚本预览 -->
    <section class="home-scripts" aria-labelledby="home-scripts-title">
      <div class="home-wrap">
        <header class="section-head section-head--dark">
          <div class="section-head__copy">
            <p class="section-kicker"><span>02</span> Little scripts</p>
            <h2 id="home-scripts-title" class="section-title">好用的脚本</h2>
          </div>
          <a class="text-link" :href="withBase('/scripts/')">
            全部脚本 <span aria-hidden="true">→</span>
          </a>
        </header>

        <div v-if="featuredScripts.length" class="home-scripts__grid">
          <a
            v-for="(item, index) in featuredScripts"
            :key="item.url"
            class="script-feature"
            :href="withBase(item.url)"
          >
            <span class="script-feature__head">
              <span class="script-feature__lang">{{ item.language }}</span>
              <span class="script-feature__no" aria-hidden="true">#{{ String(index + 1).padStart(2, '0') }}</span>
            </span>
            <h3 class="script-feature__title">{{ item.title }}</h3>
            <p class="script-feature__desc">{{ item.description }}</p>
            <span class="script-feature__foot">
              <span>读源码与用法</span>
              <span class="script-feature__arrow" aria-hidden="true">→</span>
            </span>
          </a>
        </div>
        <p v-else class="home-scripts__empty">第一段小脚本正在整理中。</p>
      </div>
    </section>

    <!-- 关于 -->
    <section class="home-about" aria-labelledby="home-about-title">
      <div class="home-wrap home-about__inner">
        <div class="home-about__seal" aria-hidden="true">
          <span class="home-about__seal-char">记</span>
          <span class="home-about__seal-name">zsliu</span>
        </div>
        <div class="home-about__copy">
          <p class="section-kicker"><span>03</span> Stay curious</p>
          <h2 id="home-about-title" class="home-about__title">
            这里没有标准答案，<br />
            只有还在路上的思考。
          </h2>
          <p class="home-about__text">
            喜欢把复杂的事情拆开看看，也喜欢把拆开的心得写成别人能看懂的话。如果某篇手记刚好帮到你，那就太好了。
          </p>
          <a class="text-link text-link--red" :href="withBase('/about')">
            再认识我一点 <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  </main>
</template>
