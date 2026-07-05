<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'

// The library reads its palette from `html[data-theme="…"]`. VitePress's header
// toggle only flips its own `.dark`, so this drives the six library themes for
// the demo. Sets the attribute on mount, clears it on unmount so it doesn't
// leak to other pages.
const themes = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'light-neon', label: 'Light Neon' },
  { id: 'dark-neon', label: 'Dark Neon' },
  { id: 'light-solarized', label: 'Light Solarized' },
  { id: 'dark-solarized', label: 'Dark Solarized' },
] as const
const theme = ref<(typeof themes)[number]['id']>('dark')

function applyTheme(id: (typeof themes)[number]['id']) {
  theme.value = id
  document.documentElement.setAttribute('data-theme', id)
}

onMounted(() => applyTheme(theme.value))
onBeforeUnmount(() => document.documentElement.removeAttribute('data-theme'))
</script>

<template>
  <div class="tp">
    <span class="tp__label">Theme:</span>
    <button
      v-for="t in themes"
      :key="t.id"
      type="button"
      class="tp__btn"
      :class="{ 'tp__btn--active': theme === t.id }"
      @click="applyTheme(t.id)"
    >
      {{ t.label }}
    </button>
  </div>
</template>

<style scoped>
.tp {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 1.25rem;
}
.tp__label {
  font-size: 0.72em;
  color: var(--c-g-700);
  margin-right: 0.2rem;
}
.tp__btn {
  padding: 0.15rem 0.5rem;
  border: 1px solid var(--c-g-300);
  border-radius: 999px;
  background: var(--c-g-100);
  color: var(--c-g-950);
  cursor: pointer;
  font-size: 0.72em;
  line-height: 1.4;
}
.tp__btn:hover {
  border-color: var(--c-p-500);
}
.tp__btn--active {
  border-color: var(--c-p-500);
  background: var(--c-p-500);
  color: var(--c-g-50);
}
</style>
