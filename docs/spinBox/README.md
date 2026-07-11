### SpinBox

A numeric input with increment/decrement buttons. Includes:
- Minimum and maximum value constraints
- Configurable decimal precision via `data-decimals` (legacy: `data-step`)
- Accelerated increment when `Shift` key held
- Direct input with value validation
- `setValue` method for programmatic value setting (independent `silent` / `flash` options)
- `refresh` method to re-sync the + / − buttons to the current value
- Click ripple animation on + / − buttons
- Flash animation on `setValue`
- Keyboard navigation (arrow keys)
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new SpinBox(); // watches all .UIsp elements

new SpinBox({ main: "UIsp" }, true); // custom selector + debug mode

// Limit scanning to a subtree and auto re-scan on DOM changes:
new SpinBox({}, false, { root: document.getElementById("app"), observe: true });
```

The optional third argument `options`:

| Option | Type | Default | Description |
|---|---|---|---|
| `root` | `Document \| HTMLElement` | `document` | Restrict scanning to this subtree, so the instance only binds spin boxes inside it. |
| `observe` | `boolean` | `false` | Attach a debounced `MutationObserver` on the root that calls `scan()` automatically when nodes are added. |

#### CSS Styles

- **Color themes:** `danger`, `info`, `primary`, `success`, `warning`
- **Size:** `xsm`, `sm`, `lg`
- **Gap:** `g-0`, `g-1`
- **Border radius:** `r-0`, `r-round`
- **Layout:** `expand`

#### Expand — fluid width

By default a spin box has a fixed track (`13rem`, or `6` / `10` / `16rem` for
`xsm` / `sm` / `lg`) and never shrinks in a flex row. Add `expand` and it drops
the fixed width and follows its parent instead. The **+ / − buttons keep their
square size**, so all the extra width goes to the input in the middle:

```html
<!-- fills the parent, whatever its width -->
<div class="UIsp primary expand" data-min="0" data-max="100"
     role="spinbutton" tabindex="0" aria-label="Amount">
  <button class="UIsp__btn" type="button" aria-label="Decrease value">−</button>
  <input class="UIsp__input" id="amount" type="text" value="0" inputmode="decimal">
  <button class="UIsp__btn" type="button" aria-label="Increase value">+</button>
</div>
```

It combines with the size modifiers — `lg expand` keeps the large height and
button size, only the width becomes fluid. Inside a flex row, pair it with
`flex: 1` on the element so it takes the leftover space rather than the full row.

#### HTML Attributes

| Attribute | Description |
|---|---|
| `data-decimals="2"` | Decimal precision — `2` produces `0.00` (clamped to `0`–`100`). Preferred name. |
| `data-step="2"` | Legacy alias for `data-decimals` (kept for backward compatibility) |
| `data-min="0"` | Minimum allowed value |
| `data-max="100"` | Maximum allowed value |
| `data-negative` | Opt-in for negative values. Use together with a negative `data-min` (min defaults to `0`, which clamps negatives away). Allows typing a leading `-`; without this attribute the component is positive-only by design |
| `data-disabled` | Permanently disable the element (survives reinitialize) |

#### Events

- **Trigger:** value changes via click, keyboard, or direct input
- **Event name:** `ui-spinbox-change`
- **Return:** `{ id: "elementID", value: "0.1234" }`

```javascript
const el = document.getElementById("mySpinbox");
el.addEventListener("ui-spinbox-change", (e) => {
  console.log(e.detail); // { id: "mySpinbox", value: "3.1415" }
});
```

#### Destroy

`destroy()` is teardown only: it aborts all event listeners, disconnects the observer (if any) and clears the per-element bind markers, then recreates its `AbortController` so the **same instance can `scan()` again**.

```javascript
const sp = new SpinBox();
sp.destroy(); // removes listeners only — does NOT disable elements
```

> **Behavior change:** `destroy()` no longer disables spin boxes. Markup-disabled elements (`data-disabled`) stay disabled.

#### Re-scan — `scan()`

Binds every not-yet-bound `.UIsp`. It is **idempotent**: elements already bound by the lib are marked with `data-uisp-bound` and skipped, so it is safe to call repeatedly. Use it after rendering new spin boxes in an SPA instead of recreating the manager:

```javascript
const sp = new SpinBox({}, false, { root: appEl });

// ...after new .UIsp elements are added to appEl:
sp.scan(); // binds only the new ones; existing listeners stay intact
```

With `{ observe: true }` this happens automatically on DOM changes.

#### Singleton factory

For a single shared manager per page, use the factory instead of `new`:

```javascript
import { getSpinBoxManager, resetManagers } from "@popovandrii/ui-elements";

getSpinBoxManager().scan(); // lazily creates one instance; later calls reuse it
resetManagers();            // drop the cached singletons
```

The first call configures the manager (same arguments as the constructor); later calls return that same instance.

#### setValue

Sets the value, clamping it to `data-min` / `data-max` and keeping the + / −
buttons in sync. By default it also emits `ui-spinbox-change` and triggers a
flash animation across the buttons and input.

```javascript
const sp = new SpinBox();
const el = document.getElementById("mySpinbox");
sp.setValue(el, 3.1415);
```

Two independent options control the side-effects:

| Option   | Default | Effect when set                                          |
| -------- | ------- | -------------------------------------------------------- |
| `silent` | `false` | `true` → does **not** emit `ui-spinbox-change`           |
| `flash`  | `true`  | `false` → skips the flash animation (suppress by design) |

```javascript
// no event, but still flashes
sp.setValue(el, 3.1415, { silent: true });

// emits the event, but no flash
sp.setValue(el, 3.1415, { flash: false });

// quiet bulk fill from data: no event, no flash
sp.setValue(el, 3.1415, { silent: true, flash: false });
```

#### refresh

Re-syncs the + / − buttons (and aria) to the input's current value without
changing it or emitting any event. Handy after assigning `input.value` directly,
bypassing `setValue`:

```javascript
input.value = "5";
sp.refresh(el); // recompute disabled state of + / − from the new value
```

#### Label tooltip (`.UIql`)

Add a small question-mark icon with a hover/focus tooltip to a label. The icon
is a CSS-only circle that inherits the element's theme; the hint text lives in
the inner `<span>`:

```html
<div class="UIsp-label">
  Amount
  <span class="UIql" tabindex="0" aria-label="Help">
    <span class="UIql__text" role="tooltip">Your hint goes here.</span>
  </span>
</div>
```

`tabindex="0"` lets the tooltip open on keyboard focus, and a mouse click keeps
it open until you click away. Nested in any themed component (spin box, switch,
select, button, button-group) the circle and bubble inherit that component's
color — inside a colored variant (`.danger`, `.info`, …) they follow it; outside
a themed host they fall back to grey. Retheme directly by overriding the
`--ql-*` custom properties (`--ql-bg`, `--ql-fg`, `--ql-border`, `--ql-tip-bg`,
`--ql-tip-fg`).

**Keeping it on screen.** The bubble is centered above the icon and never wider
than the viewport. For an icon close to a viewport edge, two alignment
modifiers make it open inward instead of overflowing (the arrow follows):

```html
<!-- icon near the LEFT edge → bubble opens to the right -->
<span class="UIql UIql--right" tabindex="0">…</span>

<!-- icon near the RIGHT edge → bubble opens to the left -->
<span class="UIql UIql--left" tabindex="0">…</span>
```

**Auto-flip (optional).** Instead of placing the modifiers by hand, call
`initQuestionTooltips()` once. It attaches delegated listeners to a root
(`document` by default) and, just before a tooltip opens, measures it and
toggles the right modifier if it would overflow — covering every `.UIql`,
including ones added later, with no per-element wiring:

```js
import { initQuestionTooltips } from "@popovandrii/ui-elements";

const teardown = initQuestionTooltips(); // whole page
// initQuestionTooltips(myDialog);       // or scope to a container
// teardown();                           // remove the listeners
```

It's optional — the CSS modifiers work on their own; the helper just sets them
automatically (pure CSS can't detect the viewport edge across all browsers).

#### Animations

- **Ripple** — radial wave on + / − button click
- **Flash** — `box-shadow` glow on buttons and input when `setValue` is called

Disable per element or for any ancestor container:

```html
<!-- disable ripple on + / − buttons -->
<div class="UIsp ui-no-ripple" ...>...</div>

<!-- disable flash on setValue -->
<div class="UIsp ui-no-flash" ...>...</div>

<!-- disable both -->
<div class="UIsp ui-no-ripple ui-no-flash" ...>...</div>
```

#### Example

```html
<div class="UIsp lg r-0" id="mySpinbox"
  data-decimals="4" data-min="1" data-max="5"
  role="spinbutton" tabindex="0" aria-label="Numeric input">
  <button class="UIsp__btn" type="button" aria-label="Decrease value">
    <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1"/></svg>
  </button>
  <input class="UIsp__input" id="elementID" type="text" value="" aria-label="Current value" inputmode="decimal">
  <button class="UIsp__btn" type="button" aria-label="Increase value">
    <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1"/></svg>
  </button>
</div>
```

<p align="center">
  <img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/spinBox-UI.png" alt="SpinBox Preview" width="673">
</p>
