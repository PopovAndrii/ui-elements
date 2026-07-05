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

const colors = [
  { id: 'sel-c1', mod: '', label: 'default' },
  { id: 'sel-c2', mod: 'danger', label: 'danger' },
  { id: 'sel-c3', mod: 'info', label: 'info' },
  { id: 'sel-c4', mod: 'primary', label: 'primary' },
  { id: 'sel-c5', mod: 'success', label: 'success' },
  { id: 'sel-c6', mod: 'warning', label: 'warning' },
]
const sizes = [
  { id: 'sel-s0', mod: 'xsm', label: 'xsm' },
  { id: 'sel-s1', mod: 'sm', label: 'sm' },
  { id: 'sel-s2', mod: '', label: 'default' },
  { id: 'sel-s3', mod: 'lg', label: 'lg' },
]
const shapes = [
  { id: 'sel-h1', mod: 'r-0', label: 'r-0' },
  { id: 'sel-h2', mod: '', label: 'default' },
  { id: 'sel-h3', mod: 'r-round', label: 'r-round' },
]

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

    <p class="ui-demo__caption">Color</p>
    <div class="ui-demo__row">
      <div v-for="c in colors" :key="c.id" :class="`UIselect ${c.mod}`" :id="c.id" tabindex="0" role="listbox">
        <span class="UIselect-selected">{{ c.label }}</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M7 12 1.4 5.6c-.7-.8-.1-2 1-2h11.5a1.2 1.2 0 0 1 .9 2L9 12.2q-.9.8-1.8 0" /></svg>
        </span>
        <input type="hidden" :name="c.id" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="1">Option 1</li>
              <li role="option" data-value="2">Option 2</li>
              <li role="option" data-value="3">Option 3</li>
            </ul>
          </li>
        </ul>
      </div>
    </div>

    <p class="ui-demo__caption">Search — add a <code>.UIselect-options__search</code> <code>&lt;li&gt;</code> to type-to-filter</p>
    <div class="ui-demo__row">
      <div class="UIselect primary" id="sel-search" tabindex="0" role="listbox">
        <span class="UIselect-selected">Pick a fruit</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M7 12 1.4 5.6c-.7-.8-.1-2 1-2h11.5a1.2 1.2 0 0 1 .9 2L9 12.2q-.9.8-1.8 0" /></svg>
        </span>
        <input type="hidden" name="sel-search" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__search" role="search">
            <input type="text" aria-label="Search options" placeholder="Type to filter…" />
          </li>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="apple">Apple</li>
              <li role="option" data-value="banana">Banana</li>
              <li role="option" data-value="cherry">Cherry</li>
              <li role="option" data-value="grape">Grape</li>
              <li role="presentation" class="divider" aria-hidden="true"></li>
              <li role="option" data-value="mango">Mango</li>
              <li role="option" data-value="orange">Orange</li>
              <li role="option" data-value="peach">Peach</li>
            </ul>
          </li>
        </ul>
      </div>
    </div>

    <p class="ui-demo__caption">Custom icon — swap the SVG inside <code>.UIselect-arrow</code> (here a magnifier + search)</p>
    <div class="ui-demo__row">
      <div class="UIselect primary" id="sel-icon" tabindex="0" role="listbox">
        <span class="UIselect-selected">Search a fruit</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M11.7 10.3a6 6 0 1 0-1.4 1.4l3.3 3.3 1.4-1.4zM7 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8" /></svg>
        </span>
        <input type="hidden" name="sel-icon" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__search" role="search">
            <input type="text" aria-label="Search options" placeholder="Type to filter…" />
          </li>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="apple">Apple</li>
              <li role="option" data-value="banana">Banana</li>
              <li role="option" data-value="cherry">Cherry</li>
              <li role="option" data-value="grape">Grape</li>
              <li role="option" data-value="mango">Mango</li>
              <li role="option" data-value="orange">Orange</li>
            </ul>
          </li>
        </ul>
      </div>
    </div>

    <p class="ui-demo__caption">Size — <code>xsm</code> · <code>sm</code> · default · <code>lg</code></p>
    <div class="ui-demo__row">
      <div v-for="s in sizes" :key="s.id" :class="`UIselect primary ${s.mod}`" :id="s.id" tabindex="0" role="listbox">
        <span class="UIselect-selected">{{ s.label }}</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M7 12 1.4 5.6c-.7-.8-.1-2 1-2h11.5a1.2 1.2 0 0 1 .9 2L9 12.2q-.9.8-1.8 0" /></svg>
        </span>
        <input type="hidden" :name="s.id" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="1">Option 1</li>
              <li role="option" data-value="2">Option 2</li>
              <li role="option" data-value="3">Option 3</li>
            </ul>
          </li>
        </ul>
      </div>
    </div>

    <p class="ui-demo__caption">Shape (no color) — <code>r-0</code> · default · <code>r-round</code></p>
    <div class="ui-demo__row">
      <div v-for="h in shapes" :key="h.id" :class="`UIselect ${h.mod}`" :id="h.id" tabindex="0" role="listbox">
        <span class="UIselect-selected">{{ h.label }}</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M7 12 1.4 5.6c-.7-.8-.1-2 1-2h11.5a1.2 1.2 0 0 1 .9 2L9 12.2q-.9.8-1.8 0" /></svg>
        </span>
        <input type="hidden" :name="h.id" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="1">Option 1</li>
              <li role="option" data-value="2">Option 2</li>
              <li role="option" data-value="3">Option 3</li>
            </ul>
          </li>
        </ul>
      </div>
    </div>

    <p class="ui-demo__caption">Width — <code>expand</code> (fills the parent)</p>
    <div class="ui-demo__row">
      <div class="UIselect primary expand" id="sel-expand" tabindex="0" role="listbox">
        <span class="UIselect-selected">expand</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M7 12 1.4 5.6c-.7-.8-.1-2 1-2h11.5a1.2 1.2 0 0 1 .9 2L9 12.2q-.9.8-1.8 0" /></svg>
        </span>
        <input type="hidden" name="sel-expand" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="1">Option 1</li>
              <li role="option" data-value="2">Option 2</li>
              <li role="option" data-value="3">Option 3</li>
            </ul>
          </li>
        </ul>
      </div>
    </div>

    <p class="ui-demo__caption">Caption — shared <code>.UIlabel</code> above the control</p>
    <div class="ui-demo__row">
      <div class="UIselect primary" id="sel-cap" tabindex="0" role="listbox" aria-labelledby="sel-cap-label">
        <span class="UIlabel" id="sel-cap-label">Fruit
          <span class="UIql" tabindex="0" aria-label="Help">
            <span class="UIql__text" role="tooltip">Pick your favorite fruit.</span>
          </span>
        </span>
        <span class="UIselect-selected">Pick a fruit</span>
        <span class="UIselect-arrow">
          <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M7 12 1.4 5.6c-.7-.8-.1-2 1-2h11.5a1.2 1.2 0 0 1 .9 2L9 12.2q-.9.8-1.8 0" /></svg>
        </span>
        <input type="hidden" name="sel-cap" />
        <ul class="UIselect-options" hidden>
          <li class="UIselect-options__items" role="presentation">
            <ul role="group">
              <li role="option" data-value="apple">Apple</li>
              <li role="option" data-value="banana">Banana</li>
              <li role="option" data-value="mango">Mango</li>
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
