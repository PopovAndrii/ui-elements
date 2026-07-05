### ButtonGroup (radio)

Radio buttons styled as standard buttons. Includes:
- Custom event dispatch
- `setValue` method for programmatic selection
- Click ripple animation on buttons
- Flash animation on the selected button when `setValue` is called
- Keyboard navigation (ARIA radio pattern: arrow keys select & skip disabled, Space / Enter select)
- Per-item disabled support
- Optional caption label above the group via the shared `.UIlabel` class
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new ButtonGroup(); // watches all .UIbg elements

new ButtonGroup({ main: "UIbg", btn: "UIbg-btn", input: "UIbg-input" }, true); // custom selectors + debug mode

// Limit scanning to a subtree and auto re-scan on DOM changes:
new ButtonGroup({}, false, { root: document.getElementById("app"), observe: true });
```

The optional third argument `options`:

| Option | Type | Default | Description |
|---|---|---|---|
| `root` | `Document \| HTMLElement` | `document` | Restrict scanning to this subtree, so the instance only binds groups inside it. |
| `observe` | `boolean` | `false` | Attach a debounced `MutationObserver` on the root that calls `scan()` automatically when nodes are added. |

#### CSS Styles

- **Color themes:** `danger`, `info`, `primary`, `success`, `warning`
- **Size:** `xsm`, `sm`, `lg`
- **Gap:** `g-0` (bar style), `g-1` (1rem gap)
- **Border radius:** `r-0`, `r-round`
- **Orientation:** `vertical`
- **Border:** `border` (adds outline around the group)

#### Caption label (`.UIlabel`)

The group has no built-in caption, so use the shared `.UIlabel` class to put a
title **above** it. Drop it as the **first child** — it is floated out of flow so
it never becomes a grid cell, and the group reserves the space above it:

```html
<div class="UIbg primary border" role="radiogroup" aria-labelledby="view-cap">
  <span class="UIlabel" id="view-cap">View mode</span>
  <input type="radio" class="UIbg-input" value="list" name="view" id="v-list" checked>
  <label class="UIbg-btn" for="v-list">List</label>
  <input type="radio" class="UIbg-input" value="grid" name="view" id="v-grid">
  <label class="UIbg-btn" for="v-grid">Grid</label>
</div>
```

A nested `.UIql` help icon inherits the group's theme automatically. The caption
dims together with a disabled group. Give it an `id` and reference it with
`aria-labelledby` on the `.UIbg` for screen readers.

#### Events

- **Trigger:** click, arrow keys (move & select, skipping disabled), or Space / Enter
- **Event name:** `ui-button-group-change`
- **Return:** `{ id: "btncheck2", value: "btncheck2" }`

```javascript
const el = document.getElementById("myButtonGroup");
el.addEventListener("ui-button-group-change", (e) => {
  console.log(e.detail); // { id: "btncheck2", value: "btncheck2" }
});
```

Elements with `checked` attribute fire the event automatically on init (page load / reinitialize).

#### Destroy

`destroy()` is teardown only: it aborts all event listeners, disconnects the observer (if any) and clears the per-element bind markers, then recreates its `AbortController` so the **same instance can `scan()` again**.

```javascript
const bg = new ButtonGroup();
bg.destroy(); // removes listeners only — does NOT disable groups
```

> **Behavior change:** `destroy()` no longer disables groups. Markup-disabled inputs (`disabled` on the radio `<input>`) stay disabled.

#### Re-scan — `scan()`

Binds every not-yet-bound `.UIbg`. It is **idempotent**: groups already bound by the lib are marked with `data-uibg-bound` and skipped, so it is safe to call repeatedly. Use it after rendering new groups in an SPA instead of recreating the manager:

```javascript
const bg = new ButtonGroup({}, false, { root: appEl });

// ...after new .UIbg elements are added to appEl:
bg.scan(); // binds only the new ones; existing listeners stay intact
```

With `{ observe: true }` this happens automatically on DOM changes.

#### Singleton factory

For a single shared manager per page, use the factory instead of `new`:

```javascript
import { getButtonGroupManager, resetManagers } from "@popovandrii/ui-elements";

getButtonGroupManager().scan(); // lazily creates one instance; later calls reuse it
resetManagers();                // drop the cached singletons
```

The first call configures the manager (same arguments as the constructor); later calls return that same instance.

#### setValue

`setValue(el, value, options?)` — shared signature across all components. Options:
`silent` (skip the `ui-button-group-change` event) and `flash` (default `true`; set
`false` to skip the highlight on the selected button).

```javascript
const bg = new ButtonGroup();
const el = document.getElementById("myButtonGroup");
bg.setValue(el, "btncheck2"); // value must match input[value]

// quiet update — no event, no flash
bg.setValue(el, "btncheck2", { silent: true, flash: false });
```

#### Animations

- **Ripple** — radial wave on button click
- **Flash** — `box-shadow` glow on the selected button when `setValue` is called

Disable per group or for any ancestor container:

```html
<!-- disable ripple -->
<div class="UIbg ui-no-ripple" ...>...</div>

<!-- disable flash -->
<div class="UIbg ui-no-flash" ...>...</div>

<!-- disable both -->
<div class="UIbg ui-no-ripple ui-no-flash" ...>...</div>
```

#### Disabled

Individual radio items can be disabled via the `disabled` attribute on the input — the state survives reinitialize:

```html
<input type="radio" class="UIbg-input" name="group1" id="opt3" value="opt3" disabled>
```

#### Example

```html
<div class="UIbg danger lg border" id="myButtonGroup" role="radiogroup" aria-label="Large radio group">
  <input type="radio" class="UIbg-input" name="btnradio1" id="btncheck1" value="btncheck1">
  <label class="UIbg-btn" for="btncheck1">Radio 1</label>

  <input type="radio" class="UIbg-input" name="btnradio1" id="btncheck2" value="btncheck2">
  <label class="UIbg-btn" for="btncheck2">Radio 2</label>

  <input type="radio" class="UIbg-input" name="btnradio1" id="btncheck3" value="btncheck3">
  <label class="UIbg-btn" for="btncheck3">Radio 3</label>

  <input type="radio" class="UIbg-input" name="btnradio1" id="btncheck4" value="btncheck4" disabled>
  <label class="UIbg-btn" for="btncheck4">Radio 4 (disabled)</label>
</div>
```

<p align="center">
  <img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/button-group-UI.png" alt="ButtonGroup Preview" width="673">
</p>
