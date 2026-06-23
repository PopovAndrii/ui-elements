<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { Button } from '../../../../src/Button'
import ThemePicker from './ThemePicker.vue'

const root = ref<HTMLElement>()
const last = ref('—')
let m: Button | null = null

function onChange(e: Event) {
  const d = (e as CustomEvent<{ id: string; value: string }>).detail
  last.value = `${d.id || '(no id)'} → ${d.value}`
}

onMounted(() => {
  m = new Button({}, false, { root: root.value!, observe: true })
  root.value!.addEventListener('ui-button-change', onChange)
})
onBeforeUnmount(() => {
  root.value?.removeEventListener('ui-button-change', onChange)
  m?.destroy()
})
</script>

<template>
  <div class="ui-demo" ref="root">
    <ThemePicker />

    <p class="ui-demo__caption">Color</p>
    <div class="ui-demo__row">
      <button class="UIb" id="b-c1" data-value="default" type="button">default</button>
      <button class="UIb danger" id="b-c2" data-value="danger" type="button">danger</button>
      <button class="UIb info" id="b-c3" data-value="info" type="button">info</button>
      <button class="UIb primary" id="b-c4" data-value="primary" type="button">primary</button>
      <button class="UIb success" id="b-c5" data-value="success" type="button">success</button>
      <button class="UIb warning" id="b-c6" data-value="warning" type="button">warning</button>
      <button class="UIb primary" id="b-c7" type="button" disabled>disabled</button>
    </div>

    <p class="ui-demo__caption">Size — <code>xsm</code> · <code>sm</code> · default · <code>lg</code></p>
    <div class="ui-demo__row">
      <button class="UIb xsm primary" id="b-s0" data-value="xsm" type="button">xsm</button>
      <button class="UIb sm primary" id="b-s1" data-value="sm" type="button">sm</button>
      <button class="UIb primary" id="b-s2" data-value="default" type="button">default</button>
      <button class="UIb lg primary" id="b-s3" data-value="lg" type="button">lg</button>
    </div>

    <p class="ui-demo__caption">Shape (no color) — <code>r-0</code> · default · <code>r-round</code></p>
    <div class="ui-demo__row">
      <button class="UIb r-0" id="b-h1" data-value="r-0" type="button">r-0</button>
      <button class="UIb" id="b-h2" data-value="default" type="button">default</button>
      <button class="UIb r-round" id="b-h3" data-value="r-round" type="button">r-round</button>
    </div>

    <p class="ui-demo__readout">
      Last <code>ui-button-change</code>: <strong>{{ last }}</strong>
    </p>
  </div>
</template>
