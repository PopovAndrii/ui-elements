### Button

A styled button with custom event dispatch. Works with both `<button>` and `<a>` elements. Includes:
- Custom event dispatch on click
- `setValue` method for programmatic value and label update
- `<a>` tag support — dispatches event instead of navigating
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new Button(); // watches all .UIb elements

new Button({ main: "UIb" }, true); // custom selector + debug mode
```

#### CSS Styles

- **Color themes:** `danger`, `info`, `primary`, `success`, `warning`
- **Size:** `sm`, `lg`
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

```javascript
const btn = new Button();
btn.destroy(); // removes event listeners, disables all buttons
```

#### setValue

Updates `data-value` and optionally the visible label:

```javascript
const btn = new Button();
const el = document.getElementById("myButton");

btn.setValue(el, "/api/users/42");                    // value only
btn.setValue(el, "/api/users/42", "Edit profile");    // value + label
```

For `<a>` elements, `href` is also updated automatically.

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
