<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch, nextTick } from 'vue'
import { SpinBox } from '../../../../src/SpinBox'

// The library is DOM-driven: it scans for `.UIsp` markup and wires it up. We
// scope the instance to THIS demo's root so it never touches the rest of the
// page, and tear it down on unmount (HMR / route change safe).
const root = ref<HTMLElement>()
const lastEvent = ref('—')
const locked = ref(false)
let instance: SpinBox | null = null

// The library reads its palette from `html[data-theme="…"]`. The header toggle
// only flips VitePress's own `.dark`, so we drive the four library themes here.
const themes = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'light-neon', label: 'Light Neon' },
  { id: 'dark-neon', label: 'Dark Neon' },
  { id: 'light-solarized', label: 'Light Solarized' },
  { id: 'dark-solarized', label: 'Dark Solarized' },
] as const
const theme = ref<(typeof themes)[number]['id']>('dark')

function applyTheme(id: (typeof themes)[number]['id']) {
  theme.value = id
  document.documentElement.setAttribute('data-theme', id)
}

function onChange(e: Event) {
  const detail = (e as CustomEvent<{ id: string; value: string }>).detail
  lastEvent.value = `${detail.id || '(no id)'} → ${detail.value}`
}

// `data-disabled` is read only at bind time, so a reactive change needs a
// re-init: destroy() unbinds, scan() re-binds reading the attributes as they
// are now. The typed value survives (it lives in the DOM input).
watch(locked, async () => {
  await nextTick()
  instance?.destroy()
  instance?.scan()
})

onMounted(() => {
  applyTheme(theme.value)
  // `root` limits the scan to this subtree instead of the whole document.
  instance = new SpinBox({}, false, { root: root.value!, observe: true })
  root.value!.addEventListener('ui-spinbox-change', onChange)
})

onBeforeUnmount(() => {
  root.value?.removeEventListener('ui-spinbox-change', onChange)
  instance?.destroy()
  // Don't leak the demo's theme onto other pages.
  document.documentElement.removeAttribute('data-theme')
})
</script>

<template>
  <div class="sb-demo" ref="root">
    <div class="sb-themes">
      <span class="sb-themes__label">Theme:</span>
      <button
        v-for="t in themes"
        :key="t.id"
        type="button"
        class="sb-theme-btn"
        :class="{ 'sb-theme-btn--active': theme === t.id }"
        @click="applyTheme(t.id)"
      >
        {{ t.label }}
      </button>
    </div>

    <p class="sb-caption">Color</p>
    <div class="sb-row">
      <div class="UIsp" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="default">
        <div class="UIsp-label">default</div>
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-c1" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp danger" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="danger">
        <div class="UIsp-label">danger</div>
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-c2" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp info" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="info">
        <div class="UIsp-label">info</div>
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-c3" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp primary" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="primary">
        <div class="UIsp-label">primary</div>
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-c4" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp success" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="success">
        <div class="UIsp-label">success</div>
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-c5" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp warning" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="warning">
        <div class="UIsp-label">warning</div>
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-c6" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
    </div>

    <hr class="sb-sep" />

    <p class="sb-caption">Decimals — <code>data-decimals</code> sets the displayed precision and the step (1/10ⁿ):</p>
    <div class="sb-row">
      <div class="UIsp primary" data-decimals="4" data-min="0" data-max="2" role="spinbutton" tabindex="0" aria-label="four decimals">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-d1" type="text" value="1.0005" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp primary" data-decimals="2" data-min="0" data-max="1" role="spinbutton" tabindex="0" aria-label="two decimals">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-d2" type="text" value="0.05" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp primary" data-decimals="2" data-min="0" data-max="200" role="spinbutton" tabindex="0" aria-label="hundred with two decimals">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-d3" type="text" value="100.00" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
    </div>

    <hr class="sb-sep" />

    <p class="sb-caption">Size — <code>xsm</code> · <code>sm</code> · default · <code>lg</code></p>
    <div class="sb-row">
      <div class="UIsp xsm primary" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="xsm">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-s0" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp sm primary" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="sm">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-s1" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp primary" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="default">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-s2" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp lg primary" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="lg">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-s3" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
    </div>

    <p class="sb-caption">Shape (no color) — <code>r-0</code> · default · <code>r-round</code></p>
    <div class="sb-row">
      <div class="UIsp r-0" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="r-0">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-h1" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="default">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-h2" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
      <div class="UIsp r-round" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="r-round">
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-h3" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
    </div>

    <hr class="sb-sep" />

    <p class="sb-caption">
      Width — <code>expand</code> drops the fixed track and fills the parent. The + / − buttons keep
      their square size, so the input in the middle takes all the extra width:
    </p>
    <div class="sb-expand-box" style="max-width: 18rem">
      <div class="UIsp primary expand" data-min="0" data-max="20" role="spinbutton" tabindex="0" aria-label="expand in a narrow parent">
        <div class="UIsp-label">parent 18rem</div>
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-e1" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
    </div>
    <div class="sb-expand-box">
      <div class="UIsp lg success expand" data-decimals="2" data-min="0" data-max="100" role="spinbutton" tabindex="0" aria-label="lg expand">
        <div class="UIsp-label">full-width parent — <code>lg expand</code> keeps the large height</div>
        <button class="UIsp__btn" type="button" aria-label="Decrease"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg></button>
        <input class="UIsp__input" id="sp-e2" type="text" value="12.50" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase"><svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg></button>
      </div>
    </div>

    <hr class="sb-sep" />

    <p class="sb-caption">Disabled — <code>data-disabled</code> in markup, rendered inert:</p>
    <div class="sb-row">
      <!-- Static disabled -->
      <div class="UIsp" data-min="0" data-max="10" data-disabled role="spinbutton" tabindex="0" aria-label="Locked">
        <button class="UIsp__btn" type="button" aria-label="Decrease">
          <svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg>
        </button>
        <input class="UIsp__input" id="locked" type="text" value="3" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase">
          <svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg>
        </button>
      </div>
    </div>

    <p class="sb-caption">
      Reactive disable — toggling <code>:data-disabled</code> re-inits via
      <code>destroy()</code> → <code>scan()</code> (the typed value survives):
    </p>
    <div class="sb-row">
      <div
        class="UIsp warning"
        data-min="0"
        data-max="100"
        :data-disabled="locked ? '' : null"
        role="spinbutton"
        tabindex="0"
        aria-label="Quantity"
      >
        <button class="UIsp__btn" type="button" aria-label="Decrease">
          <svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg>
        </button>
        <input class="UIsp__input" id="qty-lock" type="text" value="7" aria-label="Current value" inputmode="decimal" />
        <button class="UIsp__btn" type="button" aria-label="Increase">
          <svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg>
        </button>
      </div>

      <button class="sb-toggle" type="button" @click="locked = !locked">
        {{ locked ? 'Enable' : 'Disable' }}
      </button>
    </div>

    <p class="sb-readout">
      Last <code>ui-spinbox-change</code>: <strong>{{ lastEvent }}</strong>
    </p>
  </div>
</template>

<style scoped>
/*
 * The box is themed with the library's OWN palette vars (--c-g-50 … --c-g-950),
 * which the chosen `html[data-theme]` redefines (and inverts for dark themes).
 * So the background/text follow the picked theme exactly like a real page would,
 * instead of staying in VitePress's chrome colors.
 */
.sb-demo {
  padding: 1.25rem;
  border: 1px solid var(--c-g-300);
  border-radius: 12px;
  margin: 16px 0;
  background: var(--c-g-50);
  color: var(--c-g-950);
  transition:
    background-color 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease;
}
.sb-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  align-items: center;
}
/* Dashed parent so it is visible that the spin box is tracking the box, not a width of its own. */
.sb-expand-box {
  padding: 0.75rem;
  border: 1px dashed var(--c-g-300);
  border-radius: 8px;
}
.sb-expand-box + .sb-expand-box {
  margin-top: 1rem;
}
.sb-readout {
  margin: 1rem 0 0;
  font-size: 0.85em;
  color: var(--c-g-700);
}
.sb-sep {
  margin: 1.5rem 0;
  border: none;
  border-top: 1px solid var(--c-g-300);
}
.sb-caption {
  margin: 0 0 0.75rem;
  font-size: 0.85em;
  color: var(--c-g-700);
}
.sb-caption:not(:first-of-type) {
  margin-top: 1.5rem;
}
.sb-toggle {
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--c-g-300);
  border-radius: 8px;
  background: var(--c-g-100);
  color: var(--c-g-950);
  cursor: pointer;
  font-size: 0.85em;
}
.sb-toggle:hover {
  border-color: var(--c-p-500);
}
.sb-themes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 1.25rem;
}
.sb-themes__label {
  font-size: 0.72em;
  color: var(--c-g-700);
  margin-right: 0.2rem;
}
.sb-theme-btn {
  padding: 0.15rem 0.5rem;
  border: 1px solid var(--c-g-300);
  border-radius: 999px;
  background: var(--c-g-100);
  color: var(--c-g-950);
  cursor: pointer;
  font-size: 0.72em;
  line-height: 1.4;
}
.sb-theme-btn:hover {
  border-color: var(--c-p-500);
}
.sb-theme-btn--active {
  border-color: var(--c-p-500);
  background: var(--c-p-500);
  color: var(--c-g-50);
}
</style>
