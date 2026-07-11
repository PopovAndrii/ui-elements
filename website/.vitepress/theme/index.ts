import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'

// Pull the real component styles straight from source SCSS. Because VitePress
// runs on Vite + sass, the docs always reflect the current code — no build step.
import '../../../src/scss/style.scss'

// All six themes, so the demo's picker can set `html[data-theme="…"]` and the
// matching palette is already on the page. style.scss above is the :root
// default; these only add the `html[data-theme]` overrides.
import '../../../src/scss/theme-light.scss'
import '../../../src/scss/theme-dark.scss'
import '../../../src/scss/theme-light-neon.scss'
import '../../../src/scss/theme-dark-neon.scss'
import '../../../src/scss/theme-light-solarized.scss'
import '../../../src/scss/theme-dark-solarized.scss'

// Shared styling for the live demo boxes.
import './demo.css'

import SpinBoxDemo from './components/SpinBoxDemo.vue'
import SwitchDemo from './components/SwitchDemo.vue'
import ButtonDemo from './components/ButtonDemo.vue'
import ButtonGroupDemo from './components/ButtonGroupDemo.vue'
import SelectDemo from './components/SelectDemo.vue'
import ToastDemo from './components/ToastDemo.vue'
import QuestionLabelDemo from './components/QuestionLabelDemo.vue'

// Nav comes in two halves: `NavFrame` is the bar itself and is rendered on its own
// route (`/demos/nav`), `NavDemo` embeds that route in an iframe on the docs page.
// The drawer is modal and `position: fixed` — an iframe is what gives it a viewport
// of its own instead of letting it seize the docs page.
import NavDemo from './components/NavDemo.vue'
import NavFrame from './components/NavFrame.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // Registered globally so any .md page can use these demos directly.
    app.component('SpinBoxDemo', SpinBoxDemo)
    app.component('SwitchDemo', SwitchDemo)
    app.component('ButtonDemo', ButtonDemo)
    app.component('ButtonGroupDemo', ButtonGroupDemo)
    app.component('SelectDemo', SelectDemo)
    app.component('ToastDemo', ToastDemo)
    app.component('QuestionLabelDemo', QuestionLabelDemo)
    app.component('NavDemo', NavDemo)
    app.component('NavFrame', NavFrame)
  },
} satisfies Theme
