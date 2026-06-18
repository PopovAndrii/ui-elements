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
    <div class="ui-demo__row">
      <div class="UIbg primary lg border" role="radiogroup" aria-label="View mode">
        <input type="radio" class="UIbg-input" value="list" name="ex1" id="n1-1" checked />
        <label class="UIbg-btn" for="n1-1">List</label>

        <input type="radio" class="UIbg-input" value="grid" name="ex1" id="n1-2" />
        <label class="UIbg-btn" for="n1-2">Grid</label>

        <input type="radio" class="UIbg-input" value="table" name="ex1" id="n1-3" disabled />
        <label class="UIbg-btn" for="n1-3">Table</label>

        <input type="radio" class="UIbg-input" value="cards" name="ex1" id="n1-4" />
        <label class="UIbg-btn" for="n1-4">Cards</label>
      </div>

      <div class="UIbg -lg r-round g-0 sm" role="radiogroup" aria-label="View mode">
        <input type="radio" class="UIbg-input" value="list" name="ex2" id="n2-1" checked />
        <label class="UIbg-btn" for="n2-1">List</label>

        <input type="radio" class="UIbg-input" value="grid" name="ex2" id="n2-2" />
        <label class="UIbg-btn" for="n2-2">Grid</label>

        <input type="radio" class="UIbg-input" value="table" name="ex2" id="n2-3" disabled />
        <label class="UIbg-btn" for="n2-3">Table</label>

        <input type="radio" class="UIbg-input" value="cards" name="ex2" id="n2-4" />
        <label class="UIbg-btn" for="n2-4">Cards</label>
      </div>
    </div>

    <div class="ui-demo__row">
      <div class="UIbg info r-0" role="radiogroup" aria-label="Plan">
        <input type="radio" class="UIbg-input" value="free" name="ex5" id="n5-1" checked />
        <label class="UIbg-btn" for="n5-1">Free</label>

        <input type="radio" class="UIbg-input" value="pro" name="ex5" id="n5-2" />
        <label class="UIbg-btn" for="n5-2">Pro</label>

        <input type="radio" class="UIbg-input" value="team" name="ex5" id="n5-3" disabled />
        <label class="UIbg-btn" for="n5-3">Team</label>

        <input type="radio" class="UIbg-input" value="ent" name="ex5" id="n5-4" />
        <label class="UIbg-btn" for="n5-4">Enterprise</label>
      </div>

      <div class="UIbg sm danger r-round -border" role="radiogroup" aria-label="Numbers">
        <input type="radio" class="UIbg-input" value="free" name="ex6" id="n6-1" checked />
        <label class="UIbg-btn" for="n6-1">On</label>

        <input type="radio" class="UIbg-input" value="pro" name="ex6" id="n6-2" />
        <label class="UIbg-btn" for="n6-2">Off</label>
      </div>
    </div>

    <div class="ui-demo__row">
      <div class="UIbg success lg r-round border" role="radiogroup" aria-label="Plan">
        <input type="radio" class="UIbg-input" value="free" name="ex3" id="n3-1" checked />
        <label class="UIbg-btn" for="n3-1">Free</label>

        <input type="radio" class="UIbg-input" value="pro" name="ex3" id="n3-2" />
        <label class="UIbg-btn" for="n3-2">Pro</label>

        <input type="radio" class="UIbg-input" value="team" name="ex3" id="n3-3" disabled />
        <label class="UIbg-btn" for="n3-3">Team</label>

        <input type="radio" class="UIbg-input" value="ent" name="ex3" id="n3-4" />
        <label class="UIbg-btn" for="n3-4">Enterprise</label>
      </div>

      <div class="UIbg warning r-round border" role="radiogroup" aria-label="Numbers">
        <input type="radio" class="UIbg-input" value="free" name="ex4" id="n4-1" checked />
        <label class="UIbg-btn" for="n4-1">One</label>

        <input type="radio" class="UIbg-input" value="pro" name="ex4" id="n4-2" />
        <label class="UIbg-btn" for="n4-2">Two</label>
      </div>
    </div>

    <p class="ui-demo__readout">
      Last <code>ui-button-group-change</code>: <strong>{{ last }}</strong>
    </p>
  </div>
</template>
