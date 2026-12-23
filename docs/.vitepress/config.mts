import { defineConfig } from 'vitepress'
import { tokenizeForSearch } from './lib/search.mjs'

const siteTitle = 'zsliu.me · 学习手记'
const siteDescription =
  '写点代码，记点心得。这里收录 zsliu 的小脚本、技术笔记与一路踩坑攒下的学习经验。'

export default defineConfig({
  lang: 'zh-CN',
  title: siteTitle,
  titleTemplate: ':title · zsliu.me',
  description: siteDescription,
  base: '/',
  cleanUrls: true,
  lastUpdated: false,
  srcExclude: ['superpowers/**', 'README.md'],
  sitemap: {
    hostname: 'https://zsliu.me',
  },
  transformHead({ pageData }) {
    const relative = pageData.relativePath.replace(/\.md$/, '')
    if (relative === '404') return [['meta', { name: 'robots', content: 'noindex' }]]

    const pathname =
      relative === 'index'
        ? '/'
        : relative.endsWith('/index')
          ? `/${relative.slice(0, -'index'.length)}`
          : `/${relative}`

    return [['link', { rel: 'canonical', href: `https://zsliu.me${pathname}` }]]
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#91282A' }],
    ['meta', { name: 'author', content: 'zsliu' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: siteTitle }],
    ['meta', { property: 'og:title', content: siteTitle }],
    ['meta', { property: 'og:description', content: siteDescription }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
  ],
  markdown: {
    // 代码块在亮色与暗色下都保持“暖墨色底”，因此固定使用暗色语法高亮主题。
    // dark-plus 的标点与运算符足够明亮，放在暖棕底上不会“丢点”。
    theme: 'dark-plus',
    lineNumbers: true,
  },
  themeConfig: {
    logo: { src: '/logo.svg', alt: 'zsliu.me 手记本图标' },
    siteTitle: 'zsliu.me',
    nav: [
      { text: '首页', link: '/', activeMatch: '^/$' },
      { text: '笔记', link: '/notes/', activeMatch: '^/notes/' },
      { text: '脚本', link: '/scripts/', activeMatch: '^/scripts/' },
      { text: '关于', link: '/about', activeMatch: '^/about' },
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/MoSaint', ariaLabel: 'GitHub · MoSaint' },
    ],
    search: {
      provider: 'local',
      options: {
        // 内置 MiniSearch 默认按空格/标点分词，中文长句会变成一个整词。
        // 这里改用中文单字 + 二元分词，让“排错”“学习手记”这类查询能命中。
        miniSearch: {
          options: {
            tokenize: tokenizeForSearch,
          },
          searchOptions: {
            fuzzy: 0.15,
            prefix: true,
            boost: { title: 4, text: 2, titles: 1 },
          },
        },
        translations: {
          button: {
            buttonText: '搜索手记',
            buttonAriaLabel: '搜索手记',
          },
          modal: {
            displayDetails: '展开详情',
            resetButtonTitle: '清除搜索',
            backButtonTitle: '关闭搜索',
            noResultsText: '没有找到相关内容，换个词试试',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },
    outline: false,
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到亮色',
    darkModeSwitchTitle: '切换到暗色',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '回到顶部',
    langMenuLabel: '语言',
    skipToContentLabel: '跳到主要内容',
    externalLinkIcon: true,
  },
})
