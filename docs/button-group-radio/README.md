### ButtonGroup (radio)

Radio buttons styled as standard buttons. Includes:
- Custom event dispatch
- `setValue` method for programmatic selection
- Click ripple animation on buttons
- Flash animation on the selected button when `setValue` is called
- Keyboard navigation (arrow keys, Enter)
- Per-item disabled support
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new ButtonGroup(); // watches all .UIbg elements

new ButtonGroup({ main: "UIbg", btn: "UIbg-btn", input: "UIbg-input" }, true); // custom selectors + debug mode
```

#### CSS Styles

- **Color themes:** `danger`, `info`, `primary`, `success`, `warning`
- **Size:** `sm`, `lg`
- **Gap:** `g-0` (bar style), `g-1` (1rem gap)
- **Border radius:** `r-0`, `r-round`
- **Orientation:** `vertical`
- **Border:** `border` (adds outline around the group)

#### Events

- **Trigger:** click or Enter key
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

```javascript
const bg = new ButtonGroup();
bg.destroy(); // removes event listeners, disables all groups
```

#### setValue

Triggers a flash animation on the selected button only.

```javascript
const bg = new ButtonGroup();
const el = document.getElementById("myButtonGroup");
bg.setValue(el, "btncheck2"); // value must match input[value]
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
<div class="UIbg danger lg border" id="myButtonGroup" role="group" aria-label="Large radio group">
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
