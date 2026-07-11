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
- **Compactness:** `collapse` (on the button), `ui-mobile-hide` (on any child)

#### Compactness — the narrow-screen standard

A button has a fixed height, so a label that wraps to a second line is simply
clipped. Rather than leave that to chance, the button defines **what gives way,
in order**, when it runs out of room:

1. **Icons never do.** Nothing inside the button shrinks by default, so an icon
   keeps its box instead of scaling down to make room for text.
2. **Padding and gap** go first, as the button shrinks toward its floor.
3. **The label ellipsizes.** It is the only part allowed to shrink, and it never
   wraps.
4. **The label disappears** — opt-in only, below 480px.

The button will shrink, but never past a square (`min-width` = its height), so
an icon always fits.

Steps 1–3 need no classes. They apply to plain-text buttons too, but for the
ellipsis and for step 4 the text has to live in its own element — a bare text
node cannot be hidden or truncated by CSS. Hence the two optional slots:

```html
<button class="UIb primary" data-value="save" type="button">
  <span class="UIb__icon">💾</span><span class="UIb__label">Save all changes</span>
</button>
```

| Class | On | Effect |
|---|---|---|
| `UIb__icon` | child | Keeps its size; centers its glyph/svg. |
| `UIb__label` | child | Shrinks and ellipsizes instead of wrapping. |
| `collapse` | button | Below 480px: hides `.UIb__label`, squares the button, re-centers the icon. |
| `ui-mobile-hide` | any child | Below 480px: `display: none`. |

**Step 4 — one icon and a label.** `collapse` is the shorthand:

```html
<button class="UIb success collapse" data-value="save" type="button">
  <span class="UIb__icon">💾</span><span class="UIb__label">Save changes</span>
</button>
```

**Step 4 — anything richer.** With two icons the library cannot guess which one
carries the meaning: `[💾] Save [▾]` collapsed to `[▾]` is nonsense. That is a
decision about content, so the markup makes it — mark what should go with
`ui-mobile-hide` and leave `collapse` off:

```html
<button class="UIb info g-1" data-value="export" type="button">
  <span class="UIb__icon">⬆</span>
  <span class="UIb__label ui-mobile-hide">Export report</span>
  <span class="UIb__icon ui-mobile-hide">▾</span>
</button>
```

`ui-mobile-hide` is a global utility (like `ui-no-ripple`) and works on any
element, not just inside a button.

> **Accessibility.** A hidden label leaves the accessibility tree, so a
> collapsed button would have no accessible name at exactly the width where it
> has no visible text either. `scan()` therefore mirrors `.UIb__label` into
> `aria-label` for you. A hand-written `aria-label` always wins and is never
> overwritten.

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

`label` is written into the `.UIb__label` slot when the markup has one, so icons
around it survive the update (and the derived `aria-label` is refreshed). Without
that slot it replaces the button's whole content — the long-standing behavior,
and safe only on a text-only button. **If your button has icons, give it a
`.UIb__label`**, or `setValue({ label })` will wipe them.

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
