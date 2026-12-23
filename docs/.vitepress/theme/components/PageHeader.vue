<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  description?: string
  index?: string
}>()
</script>

<template>
  <header class="page-head">
    <p class="page-head__eyebrow">
      <span v-if="index" class="page-head__index">{{ index }}</span>
      <span class="page-head__rule" aria-hidden="true"></span>
      {{ eyebrow }}
    </p>
    <h1 class="page-head__title">{{ title }}</h1>
    <p v-if="description" class="page-head__desc">{{ description }}</p>
    <slot />
  </header>
</template>
