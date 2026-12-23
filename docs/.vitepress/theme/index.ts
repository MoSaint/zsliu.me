import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'

import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/noto-serif-sc/wght.css'
import '@fontsource-variable/noto-sans-sc/wght.css'
import '@fontsource/caveat/latin-600.css'

import './styles/base.css'
import './styles/home.css'
import './styles/pages.css'
import './styles/doc.css'

import Layout from './Layout.vue'
import DocBefore from './components/DocBefore.vue'
import SiteFooter from './components/SiteFooter.vue'
import NotFound from './components/NotFound.vue'
import PageHeader from './components/PageHeader.vue'
import ArchiveList from './components/ArchiveList.vue'
import ScriptList from './components/ScriptList.vue'
import Home from './components/Home.vue'
import NotebookArt from './components/NotebookArt.vue'
import AboutPage from './components/AboutPage.vue'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('PageHeader', PageHeader)
    app.component('ArchiveList', ArchiveList)
    app.component('ScriptList', ScriptList)
    app.component('Home', Home)
    app.component('NotebookArt', NotebookArt)
    app.component('AboutPage', AboutPage)
    app.component('DocBefore', DocBefore)
    app.component('SiteFooter', SiteFooter)
    app.component('NotFound', NotFound)
  },
} satisfies Theme
