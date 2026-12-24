<script setup lang="ts">
import { withBase } from 'vitepress'
import PageHeader from './PageHeader.vue'
</script>

<template>
  <div class="about-page">
    <div class="page-shell">
      <PageHeader
        index="03"
        eyebrow="About / 关于"
        title="你好，我是 zsliu。"
        description="记录小脚本、学习笔记和踩坑经验的地方，也是留给未来的一张地图。"
      />

      <div class="about-grid">
        <div class="about-main">
          <section class="about-block">
            <h2 class="about-block__title">
              <span class="about-block__no">01</span>
              这个小站是做什么的
            </h2>
            <p>
              这个网站用来记录我在学习和动手实践中的一些小收获：一个顺手的小脚本，一段技术笔记，或者某个终于想明白的概念。
            </p>
            <p>
              不追求写成完整的教程，也不假装什么都懂。希望这里像一本摊开在桌上的手记——写得具体一点，下一次翻到的时候，能少走一点弯路。
            </p>
            <blockquote class="about-quote">
              <p>“先写下来，再慢慢弄懂。”</p>
              <footer>这个站点想坚持的事</footer>
            </blockquote>
          </section>

          <section class="about-block">
            <h2 class="about-block__title">
              <span class="about-block__no">02</span>
              这里有什么
            </h2>
            <div class="about-explore">
              <a class="about-explore__item" :href="withBase('/notes/')">
                <span class="about-explore__mark" aria-hidden="true">笔</span>
                <span class="about-explore__copy">
                  <span class="about-explore__name">笔记</span>
                  <span class="about-explore__desc">学习方法、踩坑记录，还有一些仍在思考的问题。</span>
                </span>
                <span class="about-explore__arrow" aria-hidden="true">→</span>
              </a>
              <a class="about-explore__item" :href="withBase('/scripts/')">
                <span class="about-explore__mark about-explore__mark--script" aria-hidden="true">码</span>
                <span class="about-explore__copy">
                  <span class="about-explore__name">脚本</span>
                  <span class="about-explore__desc">解决日常小问题的工具，每个都带完整源码和用法。</span>
                </span>
                <span class="about-explore__arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </section>

          <section class="about-block">
            <h2 class="about-block__title">
              <span class="about-block__no">03</span>
              关于这本手记的颜色
            </h2>
            <p>
              网站的底色是暖纸白，主色取意湖南大学的校色“湖大红”——沉稳的朱砂色，配一点赭金和墨蓝，像一本摊在桌上的手记本。这里不是湖南大学官方页面，只是一个个人学习角落。
            </p>
            <ul class="swatches" aria-label="网站主色板">
              <li class="swatch swatch--red">
                <span class="swatch__color" aria-hidden="true"></span>
                <span class="swatch__name">湖大红</span>
                <span class="swatch__hex">#91282A</span>
              </li>
              <li class="swatch swatch--paper">
                <span class="swatch__color" aria-hidden="true"></span>
                <span class="swatch__name">暖纸白</span>
                <span class="swatch__hex">#FAF6EF</span>
              </li>
              <li class="swatch swatch--gold">
                <span class="swatch__color" aria-hidden="true"></span>
                <span class="swatch__name">赭金</span>
                <span class="swatch__hex">#B88748</span>
              </li>
              <li class="swatch swatch--ink">
                <span class="swatch__color" aria-hidden="true"></span>
                <span class="swatch__name">墨蓝</span>
                <span class="swatch__hex">#23364E</span>
              </li>
            </ul>
          </section>
        </div>

        <aside class="about-side" aria-label="个人资料卡片">
          <div class="profile-card">
            <div class="profile-card__seal" aria-hidden="true">
              <span>z</span>
            </div>
            <p class="profile-card__name">zsliu</p>
            <p class="profile-card__role">记录小脚本、学习笔记和踩坑经验</p>
            <dl class="profile-card__facts">
              <div class="profile-card__fact">
                <dt>站点</dt>
                <dd>zsliu.me</dd>
              </div>
              <div class="profile-card__fact">
                <dt>GitHub</dt>
                <dd>
                  <a href="https://github.com/MoSaint" target="_blank" rel="noopener noreferrer">@MoSaint ↗</a>
                </dd>
              </div>
            </dl>
            <p class="profile-card__hint">占位简介（初稿）——等你想好怎么描述自己，随时可以把它改得更像你。</p>
          </div>

          <div class="now-card">
            <p class="now-card__label">Plan / 打算慢慢写</p>
            <ul class="now-card__list">
              <li><span class="now-card__dot" aria-hidden="true"></span>把平时顺手的小脚本整理过来</li>
              <li><span class="now-card__dot" aria-hidden="true"></span>给每个踩过的坑留一篇手记</li>
              <li><span class="now-card__dot" aria-hidden="true"></span>把想明白的事写得更清楚一点</li>
            </ul>
          </div>
        </aside>
      </div>

      <section class="about-cta">
        <div class="about-cta__copy">
          <p class="about-cta__kicker">Say hello</p>
          <h2 class="about-cta__title">有想法，或者只是想打个招呼？</h2>
          <p class="about-cta__text">可以在 GitHub 找到我，也欢迎从某篇手记开始，看看我们在关心的事情有没有交集。</p>
        </div>
        <div class="about-cta__actions">
          <a
            class="btn btn--primary"
            href="https://github.com/MoSaint"
            target="_blank"
            rel="noopener noreferrer"
          >
            去 GitHub 看看 <span aria-hidden="true">↗</span>
          </a>
          <a class="btn btn--ghost" :href="withBase('/notes/')">读一篇手记 <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </div>
  </div>
</template>
