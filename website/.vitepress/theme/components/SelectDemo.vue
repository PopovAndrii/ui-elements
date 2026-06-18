<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { Select } from '../../../../src/Select'
import ThemePicker from './ThemePicker.vue'

const root = ref<HTMLElement>()
const last = ref('—')
let m: Select | null = null

function onChange(e: Event) {
  const d = (e as CustomEvent<{ id: string; value: string }>).detail
  last.value = `${d.id || '(no id)'} → ${d.value}`
}

onMounted(() => {
  m = new Select({}, false, { root: root.value!, observe: true })
  root.value!.addEventListener('ui-select-change', onChange)
})
onBeforeUnmount(() => {
  root.value?.removeEventListener('ui-select-change', onChange)
  // dispose() also removes the document-level outside-click listener.
  m?.dispose()
})
</script>

<template>
  <div class="ui-demo" ref="root">
    <ThemePicker />
    <div class="ui-demo__row">
      <div class="UIselect primary" id="sel-search" tabindex="0" role="listbox">
        <span class="UIselect-selected">Pick a fruit</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
            <path d="M7 12 1.4 5.6c-.7-.8-.1-2 1-2h11.5a1.2 1.2 0 0 1 .9 2L9 12.2q-.9.8-1.8 0" />
          </svg>
        </span>
        <input type="hidden" name="fruit-search" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__search" role="search">
            <input type="text" aria-label="Search options" />
          </li>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="apple">Apple</li>
              <li role="option" data-value="banana">Banana</li>
              <li role="option" data-value="cherry">Cherry</li>
              <li role="presentation" class="divider" aria-hidden="true"></li>
              <li role="option" data-value="mango" aria-selected="true">Mango</li>
              <li role="option" data-value="orange">Orange</li>
              <li role="option" data-value="peach">Peach</li>
            </ul>
          </li>
        </ul>
      </div>
      <div class="UIselect warning r-0" id="sel-plain" tabindex="0" role="listbox">
        <span class="UIselect-selected">Pick a fruit</span>
        <input type="hidden" name="fruit-plain" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="apple">Apple</li>
              <li role="option" data-value="banana">Banana</li>
              <li role="option" data-value="cherry">Cherry</li>
              <li role="presentation" class="divider" aria-hidden="true"></li>
              <li role="option" data-value="mango" aria-selected="true">Mango</li>
              <li role="option" data-value="orange">Orange</li>
              <li role="option" data-value="peach">Peach</li>
            </ul>
          </li>
        </ul>
      </div>
      <div class="UIselect info r-round sm" id="sel-small" tabindex="0" role="listbox">
        <span class="UIselect-selected">Pick a fruit</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
            <path d="M7 12 1.4 5.6c-.7-.8-.1-2 1-2h11.5a1.2 1.2 0 0 1 .9 2L9 12.2q-.9.8-1.8 0" />
          </svg>
        </span>
        <input type="hidden" name="fruit-small" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__search" role="search">
            <input type="text" aria-label="Search options" />
          </li>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="apple">Apple</li>
              <li role="option" data-value="banana">Banana</li>
              <li role="option" data-value="cherry">Cherry</li>
              <li role="presentation" class="divider" aria-hidden="true"></li>
              <li role="option" data-value="mango" aria-selected="true">Mango</li>
              <li role="option" data-value="orange">Orange</li>
              <li role="option" data-value="peach">Peach</li>
              <li role="option" data-value="peach1">Peach1</li>
              <li role="option" data-value="peach2">Peach2</li>
              <li role="option" data-value="peach3">Peach3</li>
              <li role="option" data-value="peach4">Peach4</li>
              <li role="option" data-value="peach5">Peach5</li>
              <li role="option" data-value="peach6">Peach6</li>
            </ul>
          </li>
        </ul>
      </div>
      <div class="UIselect lg expand" id="expand" tabindex="0" role="listbox">
        <span class="UIselect-selected">Expand</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
            <path d="M7 12 1.4 5.6c-.7-.8-.1-2 1-2h11.5a1.2 1.2 0 0 1 .9 2L9 12.2q-.9.8-1.8 0" />
          </svg>
        </span>
        <input type="hidden" name="example-4" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__search" role="search">
            <input type="text" aria-label="Search options" />
          </li>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="apple">Apple</li>
              <li role="option" data-value="banana">Banana</li>
              <li role="option" data-value="cherry">Cherry</li>
              <li role="presentation" class="divider" aria-hidden="true"></li>
              <li role="option" data-value="mango" aria-selected="true">Mango</li>
              <li role="option" data-value="orange">Orange</li>
              <li role="option" data-value="peach">Peach</li>
            </ul>
          </li>
        </ul>
      </div>
    </div>

    <p class="ui-demo__readout">
      Last <code>ui-select-change</code>: <strong>{{ last }}</strong>
    </p>
  </div>
</template>
