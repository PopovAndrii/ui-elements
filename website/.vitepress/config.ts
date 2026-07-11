import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: '@popovandrii/ui-elements',
  description:
    'Lightweight, accessible, themeable TypeScript UI components — zero dependencies.',

  // GitLab Pages "unique domains" serve the site from the ROOT of a per-project
  // host (e.g. https://ui-elements-355000.gitlab.io/), so assets live at '/'.
  // Use '/<repo>/' only for the legacy <namespace>.gitlab.io/<repo>/ scheme.
  base: '/',

  // Running inside Docker: host file edits reach the container via a bind
  // mount, where inotify events often don't propagate — so HMR misses them.
  // Polling makes the watcher reliable at the cost of a little CPU.
  vite: {
    server: {
      watch: {
        usePolling: true,
        interval: 200,
      },
    },
    // Use Dart Sass's modern compiler API instead of the deprecated legacy one
    // (silences the "legacy-js-api" deprecation warning on every .scss).
    css: {
      preprocessorOptions: {
        scss: { api: 'modern-compiler' },
      },
    },
  },

  themeConfig: {
    // Top navigation bar.
    nav: [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'Components', link: '/components/spinbox' },
    ],

    // Left sidebar. Keyed by path prefix so Guide and Components can have
    // different menus, but here we show one shared tree everywhere.
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Introduction', link: '/guide/introduction' },
          { text: 'Installation', link: '/guide/installation' },
          { text: 'Theming', link: '/guide/theming' },
        ],
      },
      {
        // Every component is split into an HTML & CSS page (markup + classes +
        // live example) and a JavaScript page (init + events + API + Vue).
        text: 'Components',
        items: [
          {
            text: 'SpinBox',
            collapsed: false,
            items: [
              { text: 'HTML & CSS', link: '/components/spinbox' },
              { text: 'JavaScript', link: '/components/spinbox-js' },
              { text: 'Usage with Vue', link: '/components/spinbox-vue' },
            ],
          },
          {
            text: 'Switch',
            collapsed: false,
            items: [
              { text: 'HTML & CSS', link: '/components/switch' },
              { text: 'JavaScript', link: '/components/switch-js' },
            ],
          },
          {
            text: 'Select',
            collapsed: false,
            items: [
              { text: 'HTML & CSS', link: '/components/select' },
              { text: 'JavaScript', link: '/components/select-js' },
            ],
          },
          {
            text: 'Button',
            collapsed: false,
            items: [
              { text: 'HTML & CSS', link: '/components/button' },
              { text: 'JavaScript', link: '/components/button-js' },
            ],
          },
          {
            text: 'ButtonGroup',
            collapsed: false,
            items: [
              { text: 'HTML & CSS', link: '/components/button-group' },
              { text: 'JavaScript', link: '/components/button-group-js' },
            ],
          },
          {
            text: 'Toast',
            collapsed: false,
            items: [
              { text: 'HTML & CSS', link: '/components/toast' },
              { text: 'JavaScript', link: '/components/toast-js' },
            ],
          },
          {
            text: 'Nav',
            collapsed: false,
            items: [
              { text: 'HTML & CSS', link: '/components/nav' },
              { text: 'JavaScript', link: '/components/nav-js' },
            ],
          },
          {
            text: 'QuestionLabel',
            collapsed: false,
            items: [
              { text: 'HTML & CSS', link: '/components/question-label' },
              { text: 'JavaScript', link: '/components/question-label-js' },
            ],
          },
        ],
      },
    ],

    socialLinks: [
      { icon: 'gitlab', link: 'https://gitlab.com/AndreyPopov/ui-elements' },
    ],

    search: { provider: 'local' },
  },
})
