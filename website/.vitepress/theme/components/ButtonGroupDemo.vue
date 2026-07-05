<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { ButtonGroup } from '../../../../src/ButtonGroup'
import ThemePicker from './ThemePicker.vue'

const root = ref<HTMLElement>()
const last = ref('—')
let m: ButtonGroup | null = null

function onChange(e: Event) {
  const d = (e as CustomEvent<{ id: string; value: string }>).detail
  last.value = `${d.id} → ${d.value}`
}

onMounted(() => {
  m = new ButtonGroup({}, false, { root: root.value!, observe: true })
  root.value!.addEventListener('ui-button-group-change', onChange)
})
onBeforeUnmount(() => {
  root.value?.removeEventListener('ui-button-group-change', onChange)
  m?.destroy()
})
</script>

<template>
  <div class="ui-demo" ref="root">
    <ThemePicker />

    <p class="ui-demo__caption">Color</p>
    <div class="ui-demo__row">
      <div class="UIbg border" role="radiogroup" aria-label="default">
        <input type="radio" class="UIbg-input" value="on" name="bgc1" id="bgc1-a" checked />
        <label class="UIbg-btn" for="bgc1-a">On</label>
        <input type="radio" class="UIbg-input" value="off" name="bgc1" id="bgc1-b" />
        <label class="UIbg-btn" for="bgc1-b">Off</label>
      </div>
      <div class="UIbg danger border" role="radiogroup" aria-label="danger">
        <input type="radio" class="UIbg-input" value="on" name="bgc2" id="bgc2-a" checked />
        <label class="UIbg-btn" for="bgc2-a">On</label>
        <input type="radio" class="UIbg-input" value="off" name="bgc2" id="bgc2-b" />
        <label class="UIbg-btn" for="bgc2-b">Off</label>
      </div>
      <div class="UIbg info border" role="radiogroup" aria-label="info">
        <input type="radio" class="UIbg-input" value="on" name="bgc3" id="bgc3-a" checked />
        <label class="UIbg-btn" for="bgc3-a">On</label>
        <input type="radio" class="UIbg-input" value="off" name="bgc3" id="bgc3-b" />
        <label class="UIbg-btn" for="bgc3-b">Off</label>
      </div>
      <div class="UIbg success border" role="radiogroup" aria-label="success">
        <input type="radio" class="UIbg-input" value="on" name="bgc4" id="bgc4-a" checked />
        <label class="UIbg-btn" for="bgc4-a">On</label>
        <input type="radio" class="UIbg-input" value="off" name="bgc4" id="bgc4-b" />
        <label class="UIbg-btn" for="bgc4-b">Off</label>
      </div>
      <div class="UIbg warning border" role="radiogroup" aria-label="warning">
        <input type="radio" class="UIbg-input" value="on" name="bgc5" id="bgc5-a" checked />
        <label class="UIbg-btn" for="bgc5-a">On</label>
        <input type="radio" class="UIbg-input" value="off" name="bgc5" id="bgc5-b" />
        <label class="UIbg-btn" for="bgc5-b">Off</label>
      </div>
      <div class="UIbg primary border" role="radiogroup" aria-label="primary">
        <input type="radio" class="UIbg-input" value="on" name="bgc6" id="bgc6-a" checked />
        <label class="UIbg-btn" for="bgc6-a">On</label>
        <input type="radio" class="UIbg-input" value="off" name="bgc6" id="bgc6-b" />
        <label class="UIbg-btn" for="bgc6-b">Off</label>
      </div>
    </div>

    <p class="ui-demo__caption">Size — <code>xsm</code> · <code>sm</code> · default · <code>lg</code></p>
    <div class="ui-demo__row">
      <div class="UIbg xsm primary border" role="radiogroup" aria-label="xsm">
        <input type="radio" class="UIbg-input" value="a" name="bgs0" id="bgs0-a" checked />
        <label class="UIbg-btn" for="bgs0-a">xsm</label>
        <input type="radio" class="UIbg-input" value="b" name="bgs0" id="bgs0-b" />
        <label class="UIbg-btn" for="bgs0-b">B</label>
      </div>
      <div class="UIbg sm primary border" role="radiogroup" aria-label="sm">
        <input type="radio" class="UIbg-input" value="a" name="bgs1" id="bgs1-a" checked />
        <label class="UIbg-btn" for="bgs1-a">sm</label>
        <input type="radio" class="UIbg-input" value="b" name="bgs1" id="bgs1-b" />
        <label class="UIbg-btn" for="bgs1-b">B</label>
      </div>
      <div class="UIbg primary border" role="radiogroup" aria-label="default">
        <input type="radio" class="UIbg-input" value="a" name="bgs2" id="bgs2-a" checked />
        <label class="UIbg-btn" for="bgs2-a">default</label>
        <input type="radio" class="UIbg-input" value="b" name="bgs2" id="bgs2-b" />
        <label class="UIbg-btn" for="bgs2-b">B</label>
      </div>
      <div class="UIbg lg primary border" role="radiogroup" aria-label="lg">
        <input type="radio" class="UIbg-input" value="a" name="bgs3" id="bgs3-a" checked />
        <label class="UIbg-btn" for="bgs3-a">lg</label>
        <input type="radio" class="UIbg-input" value="b" name="bgs3" id="bgs3-b" />
        <label class="UIbg-btn" for="bgs3-b">B</label>
      </div>
    </div>

    <p class="ui-demo__caption">Shape (no color) — <code>r-0</code> · default · <code>r-round</code></p>
    <div class="ui-demo__row">
      <div class="UIbg r-0 border" role="radiogroup" aria-label="r-0">
        <input type="radio" class="UIbg-input" value="a" name="bgh1" id="bgh1-a" checked />
        <label class="UIbg-btn" for="bgh1-a">r-0</label>
        <input type="radio" class="UIbg-input" value="b" name="bgh1" id="bgh1-b" />
        <label class="UIbg-btn" for="bgh1-b">B</label>
      </div>
      <div class="UIbg border" role="radiogroup" aria-label="default">
        <input type="radio" class="UIbg-input" value="a" name="bgh2" id="bgh2-a" checked />
        <label class="UIbg-btn" for="bgh2-a">default</label>
        <input type="radio" class="UIbg-input" value="b" name="bgh2" id="bgh2-b" />
        <label class="UIbg-btn" for="bgh2-b">B</label>
      </div>
      <div class="UIbg r-round border" role="radiogroup" aria-label="r-round">
        <input type="radio" class="UIbg-input" value="a" name="bgh3" id="bgh3-a" checked />
        <label class="UIbg-btn" for="bgh3-a">r-round</label>
        <input type="radio" class="UIbg-input" value="b" name="bgh3" id="bgh3-b" />
        <label class="UIbg-btn" for="bgh3-b">B</label>
      </div>
    </div>

    <p class="ui-demo__caption">Gap &amp; border — <code>g-0</code> (joined) · no <code>border</code></p>
    <div class="ui-demo__row">
      <div class="UIbg primary g-0 border" role="radiogroup" aria-label="g-0 joined">
        <input type="radio" class="UIbg-input" value="day" name="bggap" id="bggap-1" checked />
        <label class="UIbg-btn" for="bggap-1">Day</label>
        <input type="radio" class="UIbg-input" value="week" name="bggap" id="bggap-2" />
        <label class="UIbg-btn" for="bggap-2">Week</label>
        <input type="radio" class="UIbg-input" value="month" name="bggap" id="bggap-3" />
        <label class="UIbg-btn" for="bggap-3">Month</label>
      </div>
      <div class="UIbg primary" role="radiogroup" aria-label="no border">
        <input type="radio" class="UIbg-input" value="a" name="bgnb" id="bgnb-1" checked />
        <label class="UIbg-btn" for="bgnb-1">no border</label>
        <input type="radio" class="UIbg-input" value="b" name="bgnb" id="bgnb-2" />
        <label class="UIbg-btn" for="bgnb-2">B</label>
        <input type="radio" class="UIbg-input" value="c" name="bgnb" id="bgnb-3" />
        <label class="UIbg-btn" for="bgnb-3">C</label>
      </div>
    </div>

    <p class="ui-demo__caption">Caption — shared <code>.UIlabel</code> above the group</p>
    <div class="ui-demo__row">
      <div class="UIbg primary border" role="radiogroup" aria-labelledby="bgcap-label">
        <span class="UIlabel" id="bgcap-label">View mode
          <span class="UIql" tabindex="0" aria-label="Help">
            <span class="UIql__text" role="tooltip">Switch how items are laid out.</span>
          </span>
        </span>
        <input type="radio" class="UIbg-input" value="list" name="bgcap" id="bgcap-1" checked />
        <label class="UIbg-btn" for="bgcap-1">List</label>
        <input type="radio" class="UIbg-input" value="grid" name="bgcap" id="bgcap-2" />
        <label class="UIbg-btn" for="bgcap-2">Grid</label>
        <input type="radio" class="UIbg-input" value="table" name="bgcap" id="bgcap-3" />
        <label class="UIbg-btn" for="bgcap-3">Table</label>
      </div>
    </div>

    <p class="ui-demo__readout">
      Last <code>ui-button-group-change</code>: <strong>{{ last }}</strong>
    </p>
  </div>
</template>
