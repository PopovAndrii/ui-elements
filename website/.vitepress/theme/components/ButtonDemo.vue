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
    <div class="ui-demo__row">
      <button class="UIb primary" id="b-save" data-value="save" type="button">
        Save
      </button>
      <button class="UIb success g-1" id="b-ok" data-value="confirm" type="button">
        <span>✓</span>Confirm<span></span>
      </button>
      <button class="UIb danger r-round" id="b-del" data-value="delete" type="button">
        Delete
      </button>
      <button class="UIb" type="button" disabled>Disabled</button>
    </div>

    <p class="ui-demo__readout">
      Last <code>ui-button-change</code>: <strong>{{ last }}</strong>
    </p>
  </div>
</template>
