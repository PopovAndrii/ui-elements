### Button

A styled button with custom event dispatch. Works with both `<button>` and `<a>` elements. Includes:
- Custom event dispatch on click
- `setValue` method for programmatic value and label update
- Click ripple animation
- Flash animation on `setValue`
- `<a>` tag support — dispatches the event and navigates when `href` is a real URL (a `#`/empty `href` stays an in-page button)
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new Button(); // watches all .UIb elements

new Button({ main: "UIb" }, true); // custom selector + debug mode

// Limit scanning to a subtree and auto re-scan on DOM changes:
new Button({}, false, { root: document.getElementById("app"), observe: true });
```

The optional third argument `options`:

| Option | Type | Default | Description |
|---|---|---|---|
| `root` | `Document \| HTMLElement` | `document` | Restrict scanning to this subtree, so the instance only binds buttons inside it. |
| `observe` | `boolean` | `false` | Attach a debounced `MutationObserver` on the root that calls `scan()` automatically when nodes are added. |

#### CSS Styles

- **Color themes:** `danger`, `info`, `primary`, `success`, `warning`
- **Size:** `xsm`, `sm`, `lg`
- **Gap:** `g-0`, `g-1`
- **Border radius:** `r-0`, `r-round`
- **Layout:** `expand`, `between`, `around`

#### Events

- **Trigger:** click
- **Event name:** `ui-button-change`
- **Return:** `{ id: "b1", value: "your_data" }`

```javascript
const el = document.getElementById("b1");
el.addEventListener("ui-button-change", (e) => {
  console.log(e.detail); // { id: "b1", value: "your_data" }
});
```

Value is taken from the `data-value` attribute on the element.

#### Destroy

`destroy()` is teardown only: it aborts all event listeners, disconnects the observer (if any) and clears the per-element bind markers, then recreates its `AbortController` so the **same instance can `scan()` again**.

```javascript
const btn = new Button();
btn.destroy(); // removes listeners only — does NOT disable buttons
```

> **Behavior change:** `destroy()` no longer disables buttons. To disable, use `setDisabled(el, true)`.

#### Re-scan — `scan()`

Binds every not-yet-bound `.UIb`. It is **idempotent**: elements already bound by the lib are marked with `data-uib-bound` and skipped, so it is safe to call repeatedly. Use it after rendering new buttons in an SPA — no need to recreate the manager:

```javascript
const btn = new Button({}, false, { root: appEl });

// ...after new .UIb elements are added to appEl:
btn.scan(); // binds only the new ones; existing listeners stay intact
```

With `{ observe: true }` this happens automatically on DOM changes.

#### Singleton factory

For a single shared manager per page, use the factory instead of `new`:

```javascript
import { getButtonManager, resetManagers } from "@popovandrii/ui-elements";

getButtonManager().scan(); // lazily creates one instance; later calls reuse it
resetManagers();           // drop the cached singletons (e.g. before a full teardown)
```

The first call configures the manager (same arguments as the constructor); later calls return that same instance.

#### setValue

`setValue(el, value, options?)` — shared signature across all components. Updates
`data-value` and, optionally, the visible label via `options.label`. `options.flash`
(default `true`) toggles the flash animation. (Button emits no change event, so the
shared `silent` option has no effect here.)

```javascript
const btn = new Button();
const el = document.getElementById("myButton");

btn.setValue(el, "/api/users/42");                       // value only
btn.setValue(el, "/api/users/42", { label: "Edit profile" }); // value + label
btn.setValue(el, "/api/users/42", { flash: false });     // no flash
```

For `<a>` elements, `href` is also updated automatically.

#### setDisabled

Programmatically enable or disable a button after initialization:

```javascript
btn.setDisabled(el, true);  // disable
btn.setDisabled(el, false); // enable
```

Updates `data-originally-disabled` so the state is preserved across `scan()` / reinitialize cycles.

#### Animations

- **Ripple** — radial wave from center on click
- **Flash** — `box-shadow` glow when `setValue` is called

Disable per element or for any ancestor container:

```html
<!-- disable ripple only -->
<button class="UIb ui-no-ripple">...</button>

<!-- disable flash only -->
<button class="UIb ui-no-flash">...</button>

<!-- disable both -->
<button class="UIb ui-no-ripple ui-no-flash">...</button>

<!-- disable for all buttons on the page -->
<body class="ui-no-ripple ui-no-flash">
```

#### Disabled

- `<button>` — use the native `disabled` attribute
- `<a>` — use `aria-disabled="true"` + `tabindex="-1"`

Both states survive reinitialize:

```html
<button class="UIb" data-value="x" disabled>Disabled button</button>

<a class="UIb" data-value="x" aria-disabled="true" tabindex="-1">Disabled link</a>
```

#### Example — `<button>`

```html
<button data-value="your_data" id="b1" class="UIb danger lg r-0 g-1" type="button" aria-label="description">
  <span>Icon</span>Button<span>Icon</span>
</button>
```

#### Example — `<a>`

```html
<a id="linkBtn" class="UIb primary g-1" href="/page/1" data-value="/page/1" role="button" tabindex="0">
  Link button
</a>
```

<p align="center">
  <img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/button-UI.png" alt="Button Preview" width="673">
</p>
