<script setup lang="ts">
// The *inside* of the Nav demo. It is rendered on its own docs route
// (`/demos/nav.html`) and shown through an <iframe> by NavDemo.vue, and that is
// the whole trick: the drawer is `position: fixed` and modal, so in the docs page
// itself it would take the page over — freeze its scroll, inert everything around
// it, hold the focus. An iframe is a viewport of its own, so all of that lands
// here, inside the frame, where it is the demo rather than the problem.
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { Nav } from '../../../../src/Nav'
import { Switch } from '../../../../src/Switch'
import { Select } from '../../../../src/Select'
import { SpinBox } from '../../../../src/SpinBox'
import { ButtonGroup } from '../../../../src/ButtonGroup'

const bar = ref<HTMLElement>()
const managers: { destroy(): void }[] = []
let nav: Nav | null = null

function applyTheme(dark: boolean) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

onMounted(() => {
  // The wrapper hands the docs' current light/dark down through the query string;
  // the pinned Switch takes it from there.
  const dark = new URLSearchParams(location.search).get('theme') === 'dark'
  applyTheme(dark)
  bar.value!.querySelector<HTMLInputElement>('#nav-theme-input')!.checked = dark

  nav = new Nav()
  // Scoped to the bar: the components in the slots are managed per-bar, exactly
  // as a host page would do it.
  managers.push(
    new Switch({}, false, { root: bar.value! }),
    new Select({}, false, { root: bar.value! }),
    new SpinBox({}, false, { root: bar.value! }),
    new ButtonGroup({}, false, { root: bar.value! }),
  )

  bar.value!.addEventListener('ui-switch-change', (e) => {
    applyTheme((e as CustomEvent<{ value: string }>).detail.value === 'true')
  })
})

onBeforeUnmount(() => {
  managers.forEach((m) => m.destroy())
  nav?.dispose()
})
</script>

<template>
  <nav class="UInav UInav--sticky UInav--auto-hide" ref="bar" aria-label="Main">
    <a class="UInav__logo" href="#top"><span aria-hidden="true">◈</span> Acme</a>

    <div class="UInav__panel">
      <ul class="UInav__start">
        <li>
          <div
            class="UIsp sm"
            data-step="1"
            data-min="1"
            data-max="9"
            role="spinbutton"
            tabindex="0"
            aria-label="Quantity"
          >
            <button class="UIsp__btn" type="button" aria-label="Decrease quantity">
              <svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16">
                <path d="M1 7h14v2H1" />
              </svg>
            </button>
            <input
              class="UIsp__input"
              type="text"
              value="1"
              inputmode="numeric"
              aria-label="Quantity"
            />
            <button class="UIsp__btn" type="button" aria-label="Increase quantity">
              <svg width="0.8em" height="0.8em" fill="currentColor" viewBox="0 0 16 16">
                <path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" />
              </svg>
            </button>
          </div>
        </li>

        <li>
          <div class="UIbg xsm" id="nav-view" role="radiogroup" aria-label="View">
            <input
              type="radio"
              class="UIbg-input"
              name="nav-view-mode"
              id="nav-view-grid"
              value="grid"
              checked
            />
            <label class="UIbg-btn active" for="nav-view-grid">Grid</label>

            <input
              type="radio"
              class="UIbg-input"
              name="nav-view-mode"
              id="nav-view-list"
              value="list"
            />
            <label class="UIbg-btn" for="nav-view-list">List</label>

            <input
              type="radio"
              class="UIbg-input"
              name="nav-view-mode"
              id="nav-view-map"
              value="map"
            />
            <label class="UIbg-btn" for="nav-view-map">Map</label>
          </div>
        </li>

        <li><a class="UInav__link" href="#top" aria-current="page">Docs</a></li>
      </ul>

      <div class="UInav__end">
        <a class="UInav__link" href="#top">Pricing</a>

        <div class="UIselect sm" id="nav-lang" tabindex="0" role="listbox" aria-label="Language">
          <input type="hidden" name="lang" />
          <span class="UIselect-selected"><span>English</span></span>
          <ul class="UIselect-options" hidden>
            <li class="UIselect-options__items" role="presentation">
              <ul>
                <li role="option" data-value="en" aria-selected="true">English</li>
                <li role="option" data-value="uk">Українська</li>
                <li role="option" data-value="de">Deutsch</li>
              </ul>
            </li>
          </ul>
        </div>

        <button class="UIb primary" type="button" data-value="signin">Sign in</button>
      </div>
    </div>

    <!-- Outside the panel: still on the bar with the drawer open. -->
    <div class="UInav__pinned">
      <div class="UIsw xsm" id="nav-theme" role="switch" tabindex="0">
        <label class="UIsw-label ui-mobile-hide" for="nav-theme-input">Dark</label>
        <input type="checkbox" id="nav-theme-input" hidden />
        <span class="UIsw-slider"></span>
      </div>
    </div>

    <button class="UInav__toggle" type="button"><span class="UInav__burger"></span></button>
  </nav>

  <main class="nav-frame__page" id="top">
    <p>
      <strong>Narrow the frame</strong> to get the burger, then open the drawer: the bar
      stays live behind it — the theme Switch is pinned outside the panel on purpose.
    </p>
    <p>
      <strong>Scroll down</strong> and the bar slides away (<code>.UInav--auto-hide</code>);
      scroll up a few pixels and it comes straight back, no need to travel to the top.
    </p>
    <p v-for="i in 8" :key="i">
      Filler paragraph {{ i }} — here only to give the frame something to scroll. The
      drawer's modality (inert page, frozen scroll, trapped Tab) is sealed inside this
      frame, which is why the demo can be real rather than a mock-up.
    </p>
  </main>
</template>

<style>
/* This component owns the whole document inside the frame, so it styles it. */
html,
body {
  margin: 0;
  padding: 0;
}

.nav-frame__page {
  padding: 1rem 1rem 3rem;
  font-size: 0.9rem;
  line-height: 1.6;
}

.nav-frame__page p {
  margin: 0 0 1rem;
}
</style>
