### Select

A custom dropdown with optional search. Includes:
- Custom event dispatch
- `setValue` method for programmatic value setting
- Flash animation on `setValue`
- Search filtering
- Keyboard navigation (arrow keys, Enter, Escape)
- Optional caption label above the control via the shared `.UIlabel` class
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new Select(); // watches all .UIselect elements

new Select({ main: "UIselect" }, true); // custom selector + debug mode

// Limit scanning to a subtree and auto re-scan on DOM changes:
new Select({}, false, { root: document.getElementById("app"), observe: true });
```

The optional third argument `options`:

| Option | Type | Default | Description |
|---|---|---|---|
| `root` | `Document \| HTMLElement` | `document` | Restrict scanning to this subtree. The outside-click listener that closes open dropdowns stays document-wide. |
| `observe` | `boolean` | `false` | Attach a debounced `MutationObserver` on the root that calls `scan()` automatically when nodes are added. |

Full selector map with defaults:

```javascript
new Select({
  idPrefix: "UI-option-",
  main: "UIselect",
  selected: "UIselect-selected",
  arrow: "UIselect-arrow",
  optionsList: "UIselect-options",
  search: "UIselect-options__search",
  items: "UIselect-options__items",
  flash: "UIselect--flash",   // CSS class for highlight animation on setValue
  excludedItems: ["divider"], // li classes excluded from selection
});
```

#### CSS Styles

- **Color themes:** `danger`, `info`, `primary`, `success`, `warning`
- **Size:** `xsm`, `sm`, `lg`

#### Caption label (`.UIlabel`)

Select has no built-in caption, so use the shared `.UIlabel` class to put a title
**above** the control. Drop it as the **first child** — it is floated out of flow
so it never disturbs the layout, and the box reserves the space above it:

```html
<div class="UIselect" id="fruit" tabindex="0" role="listbox" aria-labelledby="fruit-cap">
  <span class="UIlabel" id="fruit-cap">Fruit</span>
  <span class="UIselect-selected">Pick a fruit</span>
  <input type="hidden" name="fruit">
  <ul class="UIselect-options" hidden>...</ul>
</div>
```

A nested `.UIql` help icon inherits the select's theme automatically. The caption
dims together with a disabled select. Give it an `id` and reference it with
`aria-labelledby` on the `.UIselect` for screen readers.

#### Events

- **Trigger:** click on item or arrow keys + Enter
- **Event name:** `ui-select-change`
- **Return:** `{ id: "mySelect", value: "name" }`

```javascript
const el = document.getElementById("mySelect");
el.addEventListener("ui-select-change", (e) => {
  console.log(e.detail); // { id: "mySelect", value: "3" }
});
```

#### Destroy

`destroy()` is teardown only: it aborts all event listeners, disconnects the observer (if any), closes any open dropdowns and clears the per-element bind markers, then recreates its `AbortController` so the **same instance can `scan()` again**.

```javascript
const sl = new Select();
sl.destroy(); // removes listeners only — does NOT disable elements
```

> **Behavior change:** `destroy()` no longer disables selects.

#### Re-scan — `scan()`

Binds every not-yet-bound `.UIselect`. It is **idempotent**: elements already bound by the lib are marked with `data-uisel-bound` and skipped, so it is safe to call repeatedly. Use it after rendering new selects in an SPA instead of recreating the manager:

```javascript
const sl = new Select({}, false, { root: appEl });

// ...after new .UIselect elements are added to appEl:
sl.scan(); // binds only the new ones; existing listeners stay intact
```

With `{ observe: true }` this happens automatically on DOM changes.

#### Singleton factory

For a single shared manager per page, use the factory instead of `new`:

```javascript
import { getSelectManager, resetManagers } from "@popovandrii/ui-elements";

getSelectManager().scan(); // lazily creates one instance; later calls reuse it
resetManagers();           // drop the cached singletons
```

The first call configures the manager (same arguments as the constructor); later calls return that same instance.

#### setValue

`setValue(el, value, options?)` — shared signature across all components. Options:
`silent` (skip the `ui-select-change` event) and `flash` (default `true`; set `false`
to skip the highlight animation).

```javascript
const sl = new Select();
const el = document.getElementById("mySelect");
sl.setValue(el, "name"); // string or number matching data-value

// quiet bulk fill — no event, no flash
sl.setValue(el, "name", { silent: true, flash: false });
```

#### Animations

- **Flash** — `box-shadow` glow on the element when `setValue` is called

Disable per element or for any ancestor container:

```html
<!-- disable flash -->
<div class="UIselect ui-no-flash" ...>...</div>

<!-- disable for all selects in a section -->
<section class="ui-no-flash">...</section>
```

#### Disabled

Add `data-disabled` to permanently disable an element (survives reinitialize):

```html
<div class="UIselect" id="mySelect" data-disabled tabindex="0" role="listbox">
  ...
</div>
```

#### Example

```html
<div class="UIselect" id="mySelect" tabindex="0" role="listbox" aria-haspopup="listbox">
  <span class="UIselect-selected">Select an option</span>
  <span class="UIselect-arrow">&#9662;</span>
  <input type="hidden" name="mySelectId">
  <ul class="UIselect-options" hidden>
    <li class="UIselect-options__search" role="search">
      <input type="text" value="" aria-label="Search options">
    </li>
    <li class="UIselect-options__items" role="presentation">
      <ul role="group">
        <li role="option" data-value="1">Option 1</li>
        <li role="option" data-value="2">Option 2</li>
        <li role="option" data-value="3">Option 3</li>
        <li role="presentation" class="divider" aria-hidden="true"></li>
        <li role="option" data-value="name">Option 4</li>
      </ul>
    </li>
  </ul>
</div>
```

#### Without search

`UIselect-options__search` is optional and can be omitted:

```html
<div class="UIselect" id="mySelect" tabindex="0" role="listbox">
  <span class="UIselect-selected">Select</span>
  <input type="hidden" name="">
  <ul class="UIselect-options" hidden>
    <li class="UIselect-options__items" role="presentation">
      <ul role="group">
        <li role="option" data-value="1">Option 1</li>
        <li role="option" data-value="2">Option 2</li>
      </ul>
    </li>
  </ul>
</div>
```

#### SPA usage

Keep one instance and call `scan()` after each render — it only binds new elements, so no double-binding and no need to destroy/recreate:

```javascript
const sl = new Select(); // or: const sl = getSelectManager();

const el = document.getElementById("mySelect");
el.addEventListener("ui-select-change", (e) => {
  console.log(e.detail.value);
});

sl.setValue(el, "name");

// After rendering new selects:
sl.scan(); // idempotent — existing ones are skipped

// Optional: full teardown before unmounting the app
sl.destroy();
```

With `{ observe: true }` the `scan()` call is automatic; you only need `destroy()` on final teardown.

<p align="center">
  <img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/select-UI.png" alt="Select Preview" width="700">
</p>
