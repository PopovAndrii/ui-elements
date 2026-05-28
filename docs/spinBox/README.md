### SpinBox

A numeric input with increment/decrement buttons. Includes:
- Minimum and maximum value constraints
- Configurable decimal precision via `data-step`
- Accelerated increment when `Shift` key held
- Direct input with value validation
- `setValue` method for programmatic value setting
- Click ripple animation on + / − buttons
- Flash animation on `setValue`
- Keyboard navigation (arrow keys)
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new SpinBox(); // watches all .UIsp elements

new SpinBox({ main: "UIsp" }, true); // custom selector + debug mode
```

#### CSS Styles

- **Color themes:** `danger`, `info`, `primary`, `success`, `warning`
- **Size:** `sm`, `lg`
- **Gap:** `g-0`, `g-1`
- **Border radius:** `r-0`, `r-round`
- **Layout:** `expand`

#### HTML Attributes

| Attribute | Description |
|---|---|
| `data-step="2"` | Decimal precision — `2` produces `0.00` |
| `data-min="0"` | Minimum allowed value |
| `data-max="100"` | Maximum allowed value |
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

```javascript
const sp = new SpinBox();
sp.destroy(); // removes event listeners, disables all elements
```

#### setValue

Triggers a flash animation across the buttons and input.

```javascript
const sp = new SpinBox();
const el = document.getElementById("mySpinbox");
sp.setValue(el, 3.1415);
```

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
  data-step="4" data-min="1" data-max="5"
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
