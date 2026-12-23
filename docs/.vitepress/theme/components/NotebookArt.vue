<script setup lang="ts">
const coilYs = [130, 150, 170, 190, 210, 230, 250, 270, 290, 310, 330, 350, 370, 388]

function coil(y: number) {
  return `M 269 ${y} C 269 ${y - 11}, 292 ${y - 11}, 292 ${y - 2}`
}
</script>

<template>
  <svg
    class="notebook-art"
    viewBox="0 0 560 500"
    role="img"
    aria-labelledby="nb-title nb-desc"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title id="nb-title">一本摊开的手记本</title>
    <desc id="nb-desc">
      红封面的手记本摊在暖色光晕里，左页写着今天学到的小事和三条提醒，右页用大字写着 keep going，还贴着一张代码便签和一枚红色的“记”字印章。
    </desc>

    <defs>
      <pattern id="nb-rules" width="30" height="30" patternUnits="userSpaceOnUse">
        <line x1="0" y1="29.5" x2="30" y2="29.5" stroke="var(--nb-rule)" stroke-width="1" />
      </pattern>
      <clipPath id="nb-clip-left">
        <path d="M72 96 C 134 83 214 88 278 114 L 278 404 C 214 384 132 380 78 392 Z" />
      </clipPath>
      <clipPath id="nb-clip-right">
        <path d="M282 114 C 346 88 426 83 488 96 L 482 392 C 428 380 346 384 282 404 Z" />
      </clipPath>
    </defs>

    <!-- 背景暖光与点线圆环 -->
    <g aria-hidden="true">
      <path
        d="M424 26 C 506 20 552 92 538 172 C 526 250 474 290 408 262 C 348 236 330 154 352 92 C 368 46 392 30 424 26 Z"
        fill="var(--nb-halo)"
      />
      <circle
        cx="446"
        cy="148"
        r="138"
        fill="none"
        stroke="var(--nb-halo-line)"
        stroke-width="1.5"
        stroke-dasharray="2 9"
      />
    </g>

    <!-- 漂浮的小装饰 -->
    <g class="nb-float" aria-hidden="true">
      <g transform="translate(42 108) rotate(-12)">
        <path
          d="M0 -15 C 2 -5 5 -2 15 0 C 5 2 2 5 0 15 C -2 5 -5 2 -15 0 C -5 -2 -2 -5 0 -15 Z"
          fill="var(--nb-gold)"
        />
      </g>
      <g transform="translate(534 66) rotate(14) scale(.72)">
        <path
          d="M0 -15 C 2 -5 5 -2 15 0 C 5 2 2 5 0 15 C -2 5 -5 2 -15 0 C -5 -2 -2 -5 0 -15 Z"
          fill="var(--nb-red)"
          opacity=".8"
        />
      </g>
      <circle cx="514" cy="420" r="5" fill="var(--nb-gold)" opacity=".8" />
      <path
        d="M32 238 C 46 264 24 288 40 316"
        fill="none"
        stroke="var(--nb-gold)"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-dasharray="1 8"
      />
      <path
        d="M518 276 q 9 -10 18 0 q 9 10 18 0"
        fill="none"
        stroke="var(--nb-red)"
        stroke-width="2.4"
        stroke-linecap="round"
        opacity=".65"
      />
    </g>

    <!-- 手记本本体 -->
    <g class="nb-book">
      <!-- 封底、封面与纸页厚度 -->
      <rect x="48" y="74" width="458" height="342" rx="24" fill="var(--nb-cover-deep)" />
      <rect x="50" y="64" width="454" height="342" rx="22" fill="var(--nb-cover)" />
      <rect
        x="61"
        y="75"
        width="432"
        height="320"
        rx="15"
        fill="none"
        stroke="var(--nb-cover-line)"
        stroke-width="1.2"
        stroke-dasharray="2 5"
        opacity=".55"
      />

      <path
        d="M72 96 C 134 83 214 88 278 114 L 278 404 C 214 384 132 380 78 392 Z"
        fill="var(--nb-paper-edge-2)"
        transform="translate(0 6)"
      />
      <path
        d="M282 114 C 346 88 426 83 488 96 L 482 392 C 428 380 346 384 282 404 Z"
        fill="var(--nb-paper-edge-2)"
        transform="translate(0 6)"
      />
      <path
        d="M72 96 C 134 83 214 88 278 114 L 278 404 C 214 384 132 380 78 392 Z"
        fill="var(--nb-paper-edge)"
        transform="translate(0 3)"
      />
      <path
        d="M282 114 C 346 88 426 83 488 96 L 482 392 C 428 380 346 384 282 404 Z"
        fill="var(--nb-paper-edge)"
        transform="translate(0 3)"
      />

      <!-- 左右两页 -->
      <path
        d="M72 96 C 134 83 214 88 278 114 L 278 404 C 214 384 132 380 78 392 Z"
        fill="var(--nb-paper)"
        stroke="var(--nb-rule)"
        stroke-width="1"
      />
      <path
        d="M282 114 C 346 88 426 83 488 96 L 482 392 C 428 380 346 384 282 404 Z"
        fill="var(--nb-paper)"
        stroke="var(--nb-rule)"
        stroke-width="1"
      />

      <!-- 横线 -->
      <g opacity=".85" aria-hidden="true">
        <g clip-path="url(#nb-clip-left)">
          <rect x="72" y="96" width="208" height="310" fill="url(#nb-rules)" />
        </g>
        <g clip-path="url(#nb-clip-right)">
          <rect x="280" y="96" width="212" height="310" fill="url(#nb-rules)" />
        </g>
      </g>

      <!-- 书脊折痕 -->
      <path
        d="M278 116 C 268 130 268 388 278 402"
        fill="none"
        stroke="var(--nb-fold)"
        stroke-width="7"
        opacity=".28"
      />
      <path
        d="M282 116 C 292 130 292 388 282 402"
        fill="none"
        stroke="var(--nb-fold)"
        stroke-width="7"
        opacity=".22"
      />

      <!-- 红色书签丝带 -->
      <g aria-hidden="true">
        <path d="M451 80 L473 82 L469 233 L460 222 L450 229 Z" fill="var(--nb-ribbon)" />
        <path
          d="M456 86 L461 87 L458 217"
          fill="none"
          stroke="rgba(255,255,255,.28)"
          stroke-width="1.2"
        />
      </g>

      <!-- 左页内容 -->
      <g aria-hidden="true">
        <text x="104" y="128" class="nb-label">VOL. 01 · 手记本</text>
        <text x="101" y="177" class="nb-hand nb-hand--lg">today I</text>
        <text x="101" y="217" class="nb-hand nb-hand--lg">learned…</text>
        <path
          d="M103 228 C 124 221 136 234 154 228 S 186 222 204 228 S 224 233 234 227"
          fill="none"
          stroke="var(--nb-red)"
          stroke-width="2.2"
          stroke-linecap="round"
          opacity=".8"
        />

        <g v-for="(row, index) in [
          { cy: 258, y: 264, text: 'keep a note' },
          { cy: 288, y: 294, text: 'break it down' },
          { cy: 318, y: 324, text: 'try it again' },
        ]" :key="row.text">
          <circle
            cx="111"
            :cy="row.cy"
            r="7"
            fill="none"
            stroke="var(--nb-red)"
            stroke-width="1.5"
          />
          <path
            :d="`M107.4 ${row.cy + 0.4} l2.6 2.8 l4.6 -5.6`"
            fill="none"
            stroke="var(--nb-red)"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <text x="128" :y="row.y" class="nb-hand nb-hand--sm">{{ row.text }}</text>
          <line
            v-if="index === 0"
            x1="168"
            y1="257"
            x2="228"
            y2="255"
            stroke="var(--nb-gold)"
            stroke-width="1.4"
            stroke-linecap="round"
            opacity=".65"
          />
        </g>

        <text x="104" y="367" class="nb-hand nb-hand--md nb-red">start small.</text>
        <path
          d="M172 376 q 14 -7 28 0 q 14 7 28 0"
          fill="none"
          stroke="var(--nb-gold)"
          stroke-width="1.8"
          stroke-linecap="round"
          opacity=".85"
        />
        <path
          d="M237 350 l0 12 M231 356 l12 0"
          stroke="var(--nb-gold)"
          stroke-width="1.6"
          stroke-linecap="round"
          opacity=".8"
        />
      </g>

      <!-- 右页内容 -->
      <g aria-hidden="true">
        <text x="314" y="131" class="nb-label">NOTE TO SELF</text>
        <text x="310" y="183" class="nb-hand nb-hand--xl">keep</text>
        <text x="310" y="234" class="nb-hand nb-hand--xl">going.</text>
        <path
          d="M312 246 C 334 239 350 252 372 245 S 406 240 436 247"
          fill="none"
          stroke="var(--nb-red)"
          stroke-width="2.4"
          stroke-linecap="round"
          opacity=".82"
        />
        <text x="314" y="278" class="nb-hand nb-hand--xs">one step at a time.</text>

        <!-- 贴在页上的代码便签 -->
        <g transform="rotate(-1.4 382 337)">
          <rect x="314" y="303" width="132" height="63" rx="8" fill="var(--nb-code)" />
          <circle cx="324" cy="313" r="2" fill="var(--nb-code-dot)" />
          <circle cx="332" cy="313" r="2" fill="var(--nb-code-dot)" />
          <circle cx="340" cy="313" r="2" fill="var(--nb-code-dot)" />
          <text x="324" y="335" class="nb-mono nb-mono--cmd">$ python notes.py</text>
          <text x="324" y="352" class="nb-mono nb-mono--out">&gt; hello, world_</text>
        </g>

        <!-- “记”字印章 -->
        <g transform="rotate(7 463 371)">
          <rect x="446" y="352" width="34" height="34" rx="5" fill="var(--nb-red)" />
          <rect
            x="449.5"
            y="355.5"
            width="27"
            height="27"
            rx="2.5"
            fill="none"
            stroke="rgba(255,248,236,.55)"
            stroke-width="1"
          />
          <text x="463" y="377" text-anchor="middle" class="nb-seal">记</text>
        </g>
      </g>

      <!-- 顶部和纸胶带 -->
      <g transform="rotate(-30 104 88)" aria-hidden="true">
        <rect x="62" y="76" width="86" height="23" rx="2" fill="var(--nb-tape)" opacity=".93" />
        <path
          d="M74 76v23 M88 76v23 M102 76v23 M116 76v23 M130 76v23"
          stroke="rgba(255,255,255,.34)"
          stroke-width="2"
        />
      </g>

      <!-- 线圈装订 -->
      <g aria-hidden="true">
        <g v-for="y in coilYs" :key="y">
          <circle cx="280" :cy="y" r="3.6" fill="var(--nb-cover-deep)" opacity=".9" />
          <path
            :d="coil(y)"
            fill="none"
            stroke="var(--nb-coil)"
            stroke-width="2.6"
            stroke-linecap="round"
          />
        </g>
      </g>
    </g>

    <text
      x="390"
      y="466"
      text-anchor="middle"
      class="nb-hand nb-caption"
      aria-hidden="true"
    >
      keep a notebook, keep growing.
    </text>
  </svg>
</template>

<style scoped>
.notebook-art {
  --nb-cover: #8e2328;
  --nb-cover-deep: #651a1e;
  --nb-cover-line: #d9a46a;
  --nb-paper: #fffcf5;
  --nb-paper-edge: #e9dcc9;
  --nb-paper-edge-2: #f3e9db;
  --nb-rule: #e9ddcd;
  --nb-fold: #b9a08d;
  --nb-ink: #3a2927;
  --nb-ink-soft: #7a5e58;
  --nb-red: #a02e32;
  --nb-gold: #c18e4a;
  --nb-ribbon: #a52c32;
  --nb-coil: #c9b7a3;
  --nb-tape: #d8b26e;
  --nb-halo: #f0dcc9;
  --nb-halo-line: #d8bfa7;
  --nb-code: #2a2425;
  --nb-code-dot: #8d6b66;
  --nb-code-cmd: #f5e9db;
  --nb-code-out: #f0b66b;
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

:global(html.dark) .notebook-art {
  --nb-cover: #7f1e23;
  --nb-cover-deep: #561418;
  --nb-paper: #f1e8d9;
  --nb-paper-edge: #bfb09a;
  --nb-paper-edge-2: #d8c9b3;
  --nb-rule: #d9cbb8;
  --nb-ink: #2d211f;
  --nb-ink-soft: #6e5b52;
  --nb-red: #9c2c30;
  --nb-gold: #c79652;
  --nb-ribbon: #9d2b31;
  --nb-coil: #a99a89;
  --nb-tape: #c59b5d;
  --nb-halo: #3b2224;
  --nb-halo-line: #5a3335;
  --nb-code: #211d1e;
  --nb-code-dot: #7f6a63;
}

.nb-book {
  filter: drop-shadow(0 22px 24px rgba(74, 36, 30, 0.24));
}

:global(html.dark) .nb-book {
  filter: drop-shadow(0 24px 30px rgba(0, 0, 0, 0.5));
}

.nb-label {
  font-family: var(--font-sans);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.7px;
  fill: var(--nb-red);
}

.nb-hand {
  font-family: var(--font-hand);
  font-weight: 600;
  fill: var(--nb-ink);
}

.nb-hand--xl {
  font-size: 53px;
  fill: var(--nb-ink);
}

.nb-hand--lg {
  font-size: 37px;
}

.nb-hand--md {
  font-size: 27px;
}

.nb-hand--sm {
  font-size: 23px;
}

.nb-hand--xs {
  font-size: 20px;
  fill: var(--nb-ink-soft);
}

.nb-red {
  fill: var(--nb-red);
}

.nb-caption {
  font-size: 23px;
  fill: var(--nb-ink-soft);
  opacity: 0.86;
}

.nb-mono {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: -0.1px;
}

.nb-mono--cmd {
  fill: var(--nb-code-cmd);
}

.nb-mono--out {
  fill: var(--nb-code-out);
}

.nb-seal {
  font-family: var(--font-serif);
  font-size: 20px;
  font-weight: 700;
  fill: #fff8ec;
}

@media (prefers-reduced-motion: no-preference) {
  .nb-float {
    animation: nb-bob 6.5s ease-in-out infinite;
  }

  .nb-book {
    animation: nb-breathe 9s ease-in-out infinite;
  }
}

@keyframes nb-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-7px);
  }
}

@keyframes nb-breathe {
  0%,
  100% {
    transform: translateY(0) rotate(-0.4deg);
  }
  50% {
    transform: translateY(-4px) rotate(0.4deg);
  }
}
</style>
