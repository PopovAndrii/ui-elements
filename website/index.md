---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: '@popovandrii/ui-elements'
  text: 'Lightweight TypeScript UI components'
  tagline: Zero dependencies · accessible (ARIA) · themeable via CSS custom properties
  actions:
    - theme: brand
      text: Get Started
      link: /guide/introduction
    - theme: alt
      text: Components
      link: /components/spinbox
    - theme: alt
      text: npm
      link: https://www.npmjs.com/package/@popovandrii/ui-elements
    - theme: alt
      text: GitLab
      link: https://gitlab.com/AndreyPopov/ui-elements

features:
  - title: Zero dependencies
    details: Vanilla TypeScript. Drop it into any stack — no framework required.
  - title: Accessible
    details: Proper ARIA roles, keyboard support, and screen-reader value text out of the box.
  - title: Themeable
    details: Light, dark and neon themes via CSS custom properties — or define your own.
---

## Install

```sh
npm install @popovandrii/ui-elements
```

```ts
import { SpinBox } from '@popovandrii/ui-elements'
import '@popovandrii/ui-elements/style.css'

new SpinBox() // scans the page and wires every .UIsp up
```

- 📦 **npm:** [@popovandrii/ui-elements](https://www.npmjs.com/package/@popovandrii/ui-elements)
- 🦊 **Source:** [gitlab.com/AndreyPopov/ui-elements](https://gitlab.com/AndreyPopov/ui-elements)
- 📄 **License:** MIT

## Preview

<img :src="'/ui-preview.png'" alt="@popovandrii/ui-elements components" style="border-radius: 12px; max-width: 100%;" />
