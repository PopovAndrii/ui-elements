<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { Toast, type ToastPosition } from '../../../../src/Toast'
import ThemePicker from './ThemePicker.vue'

// A Toast renders into ONE container fixed at its configured position, so to pop
// toasts from different corners/edges we need one manager per position. Create
// them lazily and cache by position.
const managers = new Map<ToastPosition, Toast>()

function mgr(position: ToastPosition): Toast {
  let t = managers.get(position)
  if (!t) {
    t = new Toast({ position })
    managers.set(position, t)
  }
  return t
}

const positions: ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
]

// Typed helpers always use the top-right manager.
const success = () => mgr('top-right').success('Saved successfully')
const danger = () => mgr('top-right').danger('Something went wrong')
const info = () => mgr('top-right').info('Heads up — new update')
const warning = () => mgr('top-right').warning('Low disk space')
const primary = () => mgr('top-right').primary('Just so you know')
const sticky = () =>
  mgr('top-right').show('Sticky — close it manually', { duration: false })

const popAt = (p: ToastPosition) => mgr(p).info(`Toast · ${p}`)
const clearAll = () => managers.forEach((t) => t.clear())

onBeforeUnmount(() => {
  managers.forEach((t) => t.destroy())
  managers.clear()
})
</script>

<template>
  <div class="ui-demo">
    <ThemePicker />
    <p class="ui-demo__caption">Typed helpers (top-right, auto-dismiss):</p>
    <div class="ui-demo__row">
      <button class="UIb success" type="button" @click="success()">Success</button>
      <button class="UIb danger" type="button" @click="danger()">Danger</button>
      <button class="UIb info" type="button" @click="info()">Info</button>
      <button class="UIb warning" type="button" @click="warning()">Warning</button>
      <button class="UIb primary" type="button" @click="primary()">Primary</button>
    </div>

    <p class="ui-demo__caption">Positions — pop a toast in any corner/edge:</p>
    <div class="ui-demo__row">
      <button
        v-for="p in positions"
        :key="p"
        class="UIb"
        type="button"
        @click="popAt(p)"
      >
        {{ p }}
      </button>
    </div>

    <p class="ui-demo__caption">Other options:</p>
    <div class="ui-demo__row">
      <button class="UIb" type="button" @click="sticky()">Sticky</button>
      <button class="UIb" type="button" @click="clearAll()">Clear all</button>
    </div>
  </div>
</template>
