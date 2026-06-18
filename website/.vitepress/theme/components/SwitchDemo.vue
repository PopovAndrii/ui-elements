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
    <div class="ui-demo__row">
      <div class="UIsw primary" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-wifi" id="sw-wifi-l">Wi-Fi</label>
        <input type="checkbox" id="sw-wifi" checked hidden />
        <span class="UIsw-slider"></span>
        <span class="UIsw-slider__on">on</span>
        <span class="UIsw-slider__off">off</span>
      </div>

      <div class="UIsw success" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-sync" id="sw-sync-l">Sync</label>
        <input type="checkbox" id="sw-sync" hidden />
        <span class="UIsw-slider"></span>
      </div>

      <div class="UIsw danger" role="switch" tabindex="0">
        <label class="UIsw-label" for="sw-off" id="sw-off-l">Disabled</label>
        <input type="checkbox" id="sw-off" checked hidden disabled />
        <span class="UIsw-slider"></span>
      </div>
    </div>

    <p class="ui-demo__readout">
      Last <code>ui-switch-change</code>: <strong>{{ last }}</strong>
    </p>
  </div>
</template>
