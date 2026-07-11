<script setup lang="ts">
// The frame around the real thing. The nav itself lives on its own docs route and
// is shown here through an <iframe>: a drawer is `position: fixed` and modal, and
// an iframe is the only container that actually gives it a viewport of its own —
// `fixed` resolves against the frame, and the scroll lock, the `inert` and the Tab
// trap stay inside it instead of seizing the docs page.
//
// The width buttons are the point of the demo, not decoration: the same node is a
// bar at 900px and a drawer at 414px, and the frame is the only honest way to show
// that without asking the reader to resize their browser.
import { ref } from 'vue'
import { withBase, useData } from 'vitepress'

const { isDark } = useData()

const widths = [
  { label: '📱 414px', value: '414px' },
  { label: '💻 900px', value: '100%' },
]
const width = ref(widths[0].value)

// The frame follows the docs' own light/dark switch, so the demo never sits there
// glowing white on a dark page.
const src = () => `${withBase('/demos/nav.html')}?theme=${isDark.value ? 'dark' : 'light'}`
</script>

<template>
  <div class="nav-demo">
    <div class="nav-demo__bar">
      <button
        v-for="w in widths"
        :key="w.value"
        class="nav-demo__btn"
        :class="{ 'is-active': width === w.value }"
        type="button"
        @click="width = w.value"
      >
        {{ w.label }}
      </button>
      <a class="nav-demo__btn" :href="src()" target="_blank" rel="noopener">Open in a tab ↗</a>
    </div>

    <div class="nav-demo__viewport">
      <iframe
        :key="isDark ? 'dark' : 'light'"
        :src="src()"
        :style="{ width }"
        class="nav-demo__frame"
        title="Nav live example"
        loading="lazy"
      />
    </div>
  </div>
</template>

<style scoped>
.nav-demo {
  margin: 1rem 0 1.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
}

.nav-demo__bar {
  display: flex;
  gap: 0.5rem;
  padding: 0.5rem;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-divider);
}

.nav-demo__btn {
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 0.8rem;
  text-decoration: none;
  cursor: pointer;
}

.nav-demo__btn.is-active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.nav-demo__viewport {
  display: flex;
  justify-content: center;
  padding: 0.75rem;
  background: var(--vp-c-bg-soft);
}

.nav-demo__frame {
  height: 420px;
  max-width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  transition: width 0.25s ease;
}
</style>
