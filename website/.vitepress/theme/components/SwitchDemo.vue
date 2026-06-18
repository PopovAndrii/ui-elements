<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { Switch } from '../../../../src/Switch'
import ThemePicker from './ThemePicker.vue'

const root = ref<HTMLElement>()
const last = ref('—')
let m: Switch | null = null

function onChange(e: Event) {
  const d = (e as CustomEvent<{ id: string; value: string }>).detail
  last.value = `${d.id} → ${d.value}`
}

onMounted(() => {
  m = new Switch({}, false, { root: root.value!, observe: true })
  root.value!.addEventListener('ui-switch-change', onChange)
})
onBeforeUnmount(() => {
  root.value?.removeEventListener('ui-switch-change', onChange)
  m?.destroy()
})
</script>

<template>
  <div class="ui-demo" ref="root">
    <ThemePicker />

    <p class="ui-demo__caption">Color</p>
    <div class="ui-demo__row">
      <div class="UIsw" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-c1" id="sw-c1-l">default</label>
        <input type="checkbox" id="sw-c1" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw danger" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-c2" id="sw-c2-l">danger</label>
        <input type="checkbox" id="sw-c2" hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw info" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-c3" id="sw-c3-l">info</label>
        <input type="checkbox" id="sw-c3" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw primary" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-c4" id="sw-c4-l">primary</label>
        <input type="checkbox" id="sw-c4" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw success" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-c5" id="sw-c5-l">success</label>
        <input type="checkbox" id="sw-c5" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw warning" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-c6" id="sw-c6-l">warning</label>
        <input type="checkbox" id="sw-c6" hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw primary" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-c7" id="sw-c7-l">disabled</label>
        <input type="checkbox" id="sw-c7" checked hidden disabled />
        <span class="UIsw-slider"></span>
      </div>
    </div>

    <p class="ui-demo__caption">Size — <code>xsm</code> · <code>sm</code> · default · <code>lg</code></p>
    <div class="ui-demo__row">
      <div class="UIsw xsm" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-s1" id="sw-s1-l">xsm</label>
        <input type="checkbox" id="sw-s1" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw sm" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-s2" id="sw-s2-l">sm</label>
        <input type="checkbox" id="sw-s2" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-s3" id="sw-s3-l">default</label>
        <input type="checkbox" id="sw-s3" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw lg" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-s4" id="sw-s4-l">lg</label>
        <input type="checkbox" id="sw-s4" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
    </div>

    <p class="ui-demo__caption">Shape (no color) — <code>r-0</code> · default · <code>r-1</code></p>
    <div class="ui-demo__row">
      <div class="UIsw r-0" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-h1" id="sw-h1-l">r-0</label>
        <input type="checkbox" id="sw-h1" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-h2" id="sw-h2-l">default</label>
        <input type="checkbox" id="sw-h2" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
      <div class="UIsw r-1" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-h3" id="sw-h3-l">r-1</label>
        <input type="checkbox" id="sw-h3" checked hidden />
        <span class="UIsw-slider"></span>
      </div>
    </div>

    <p class="ui-demo__readout">
      Last <code>ui-switch-change</code>: <strong>{{ last }}</strong>
    </p>
  </div>
</template>
