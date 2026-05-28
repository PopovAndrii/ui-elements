### Switch

A toggle switch based on `<input type="checkbox">`. Includes:
- Custom event dispatch
- `setValue` method for programmatic state setting
- Click ripple animation on the slider
- Flash animation on `setValue`
- Keyboard controls (Space, arrow keys)
- Toggle labels (on / off)
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new Switch(); // watches all .UIsw elements

new Switch({ main: "UIsw" }, true); // custom selector + debug mode
```

#### CSS Styles

- **Color themes:** `primary`, `danger`, `info`, `success`, `warning`
- **Size:** `xsm`, `sm`, `lg`
- **Border radius:** `r-0`, `r-1` (round)

#### Events

- **Trigger:** click or left / right arrow keys
- **Event name:** `ui-switch-change`
- **Return:** `{ id: "idSwitchElement", value: "false" }`

```javascript
const el = document.getElementById("idSwitchElement");
el.addEventListener("ui-switch-change", (e) => {
  console.log(e.detail); // { id: "idSwitchElement", value: "true" }
});
```

#### Destroy

```javascript
const sw = new Switch();
sw.destroy(); // removes event listeners, disables all elements
```

#### setValue

Triggers a flash animation on the slider.

```javascript
const sw = new Switch();

sw.setValue("idSwitchElement", true);
// or
sw.setValue("idSwitchElement", false);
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
