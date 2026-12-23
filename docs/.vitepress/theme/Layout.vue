<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import DocBefore from './components/DocBefore.vue'
import NotFound from './components/NotFound.vue'
import SiteFooter from './components/SiteFooter.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #doc-before>
      <DocBefore />
    </template>
    <template #not-found>
      <NotFound />
    </template>
    <template #layout-bottom>
      <SiteFooter />
    </template>
  </Layout>
</template>
