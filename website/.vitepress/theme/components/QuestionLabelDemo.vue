<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { initQuestionTooltips } from '../../../../src/questionLabel'
import ThemePicker from './ThemePicker.vue'

const root = ref<HTMLElement>()
let teardown: (() => void) | null = null

onMounted(() => {
  // Call once for the subtree — one delegated listener covers every `.UIql`,
  // including ones added later. Returns a teardown function.
  teardown = initQuestionTooltips(root.value!)
})
onBeforeUnmount(() => teardown?.())
</script>

<template>
  <div class="ui-demo" ref="root">
    <ThemePicker />
    <p class="ui-demo__caption">
      Hover or focus the “?” icons — the last one opens on click only:
    </p>
    <div class="ui-demo__row" style="gap: 2.5rem">
      <span>
        Password
        <span class="UIql" tabindex="0" aria-label="Help">
          <span class="UIql__text" role="tooltip">
            Use at least 8 characters, including a number.
          </span>
        </span>
      </span>

      <span>
        API key
        <span class="UIql" tabindex="0" aria-label="Help">
          <span class="UIql__text" role="tooltip">
            You can use <strong>HTML</strong> and a
            <a href="https://example.com">link</a> — the bubble flips to stay on
            screen.
          </span>
        </span>
      </span>

      <span>
        Click only
        <span class="UIql UIql--click" tabindex="0" aria-label="Help">
          <span class="UIql__text" role="tooltip">
            With <code>UIql--click</code> this opens on click, not hover. Click
            away to close.
          </span>
        </span>
      </span>
    </div>
  </div>
</template>
