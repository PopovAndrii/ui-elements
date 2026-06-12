### Switch

A toggle switch based on `<input type="checkbox">`. Includes:
- Custom event dispatch
- `setValue` method for programmatic state setting
- Click ripple animation on the slider
- Flash animation on `setValue`
- Keyboard controls (Space, arrow keys)
- Toggle labels (on / off)
- Optional label tooltip via the themed `.UIql` question icon
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new Switch(); // watches all .UIsw elements

new Switch({ main: "UIsw" }, true); // custom selector + debug mode

// Limit scanning to a subtree and auto re-scan on DOM changes:
new Switch({}, false, { root: document.getElementById("app"), observe: true });
```

The optional third argument `options`:

| Option | Type | Default | Description |
|---|---|---|---|
| `root` | `Document \| HTMLElement` | `document` | Restrict scanning to this subtree, so the instance only binds switches inside it. |
| `observe` | `boolean` | `false` | Attach a debounced `MutationObserver` on the root that calls `scan()` automatically when nodes are added. |

#### CSS Styles

- **Color themes:** `primary`, `danger`, `info`, `success`, `warning`
- **Size:** `xsm`, `sm`, `lg`
- **Border radius:** `r-0`, `r-1` (round)
- **Label placement:** `label-top` (label above the switch; default is to the left)

#### Events

- **Trigger:** click, Space / Enter (toggle), or left / right arrow keys
- **Event name:** `ui-switch-change`
- **Return:** `{ id: "idSwitchElement", value: "false" }`

```javascript
const el = document.getElementById("idSwitchElement");
el.addEventListener("ui-switch-change", (e) => {
  console.log(e.detail); // { id: "idSwitchElement", value: "true" }
});
```

#### Destroy

`destroy()` is teardown only: it aborts all event listeners, disconnects the observer (if any) and clears the per-element bind markers, then recreates its `AbortController` so the **same instance can `scan()` again**.

```javascript
const sw = new Switch();
sw.destroy(); // removes listeners only — does NOT disable elements
```

> **Behavior change:** `destroy()` no longer disables switches. Markup-disabled inputs (`disabled` on the inner `<input>`) stay disabled.

#### Re-scan — `scan()`

Binds every not-yet-bound `.UIsw`. It is **idempotent**: elements already bound by the lib are marked with `data-uisw-bound` and skipped, so it is safe to call repeatedly. Use it after rendering new switches in an SPA instead of recreating the manager:

```javascript
const sw = new Switch({}, false, { root: appEl });

// ...after new .UIsw elements are added to appEl:
sw.scan(); // binds only the new ones; existing listeners stay intact
```

With `{ observe: true }` this happens automatically on DOM changes.

#### Singleton factory

For a single shared manager per page, use the factory instead of `new`:

```javascript
import { getSwitchManager, resetManagers } from "@popovandrii/ui-elements";

getSwitchManager().scan(); // lazily creates one instance; later calls reuse it
resetManagers();           // drop the cached singletons
```

The first call configures the manager (same arguments as the constructor); later calls return that same instance.

#### setValue

`setValue(el, value, options?)` — shared signature across all components. `el` is the
`.UIsw` element, `value` is the boolean state. Options: `silent` (skip the
`ui-switch-change` event) and `flash` (default `true`; set `false` to skip the slider
flash). Triggers a flash animation on the slider by default.

```javascript
const sw = new Switch();
const el = document.querySelector(".UIsw");

sw.setValue(el, true);
// or
sw.setValue(el, false);

// quiet update — no event, no flash
sw.setValue(el, true, { silent: true, flash: false });
```

#### Animations

- **Ripple** — radial wave on slider click
- **Flash** — `box-shadow` glow on slider when `setValue` is called

Disable per element or for any ancestor container:

```html
<!-- disable ripple -->
<div class="UIsw ui-no-ripple" ...>...</div>

<!-- disable flash -->
<div class="UIsw ui-no-flash" ...>...</div>

<!-- disable both -->
<div class="UIsw ui-no-ripple ui-no-flash" ...>...</div>
```

#### Label placement

By default the label sits to the **left** of the switch. Add `label-top` to put
it **above** instead:

```html
<div class="UIsw label-top" role="switch" tabindex="0">
  <label class="UIsw-label" for="sw1">Label</label>
  <input type="checkbox" id="sw1" hidden>
  <span class="UIsw-slider"></span>
  <span class="UIsw-slider__on">on</span>
  <span class="UIsw-slider__off">off</span>
</div>
```

The label is floated above without disturbing the slider, so it works whether or
not the switch has `on` / `off` indicators.

#### Label tooltip (`.UIql`)

Add a small question-mark icon with a hover/focus tooltip to the label. The icon
is a CSS-only circle that inherits the switch theme; the hint text lives in the
inner `<span>`:

```html
<div class="UIsw lg" role="switch" tabindex="0">
  <div class="UIsw-label">
    Label
    <span class="UIql" tabindex="0" aria-label="Help">
      <span class="UIql__text" role="tooltip">Your hint goes here.</span>
    </span>
  </div>
  <input type="checkbox" id="idSwitchElement" name="sw1" checked hidden>
  <span class="UIsw-slider"></span>
  <span class="UIsw-slider__on">on</span>
  <span class="UIsw-slider__off">off</span>
</div>
```

The label sits before the slider, so the `on` / `off` indicators stay anchored
to the right as usual. `tabindex="0"` lets the tooltip open on keyboard focus,
and a mouse click keeps it open until you click away. Inside a colored switch
(`.danger`, `.info`, …) the circle and bubble follow that color via the `--sw-*`
variables; override the `--ql-*` custom properties (`--ql-bg`, `--ql-fg`,
`--ql-border`, `--ql-tip-bg`, `--ql-tip-fg`) to retheme directly.

For an icon near a viewport edge, add `.UIql--right` (opens to the right, for
icons near the left edge) or `.UIql--left` (opens to the left, for icons near
the right edge) so the bubble stays on screen.

#### Disabled

Elements with `disabled` on the inner `<input>` are permanently disabled and survive reinitialize:

```html
<div class="UIsw" role="switch" tabindex="0">
  <input type="checkbox" id="idSwitchElement" name="sw1" disabled hidden>
  <span class="UIsw-slider"></span>
</div>
```

#### Example

```html
<div class="UIsw sm" role="switch" tabindex="0">
  <label class="UIsw-label" for="idSwitchElement" id="label-idSwitchElement">Label</label>
  <input type="checkbox" id="idSwitchElement" name="sw1" checked hidden>
  <span class="UIsw-slider"></span>
  <span class="UIsw-slider__on">on</span>
  <span class="UIsw-slider__off">off</span>
</div>
```

#### Minimal Example

```html
<div class="UIsw" role="switch" tabindex="0">
  <input type="checkbox" id="idSwitchElement" name="sw1" hidden>
  <span class="UIsw-slider"></span>
</div>
```

<p align="center">
  <img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/switch-UI.png" alt="Switch Preview" width="673">
</p>
