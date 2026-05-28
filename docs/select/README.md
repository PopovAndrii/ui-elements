### Select

A custom dropdown with optional search. Includes:
- Custom event dispatch
- `setValue` method for programmatic value setting
- Flash animation on `setValue`
- Search filtering
- Keyboard navigation (arrow keys, Enter, Escape)
- Accessible (`ARIA` / `A11Y`)
- Destroy / reinitialize lifecycle

#### Init

```javascript
new Select(); // watches all .UIselect elements

new Select({ main: "UIselect" }, true); // custom selector + debug mode
```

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
- **Size:** `sm`, `lg`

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

```javascript
const sl = new Select();
sl.destroy(); // removes event listeners, disables all elements
```

#### setValue

Triggers a flash animation on the element.

```javascript
const sl = new Select();
const el = document.getElementById("mySelect");
sl.setValue(el, "name"); // string or number matching data-value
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
    <li class="UIselect-options__items" aria-hidden="true">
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
    <li class="UIselect-options__items" aria-hidden="true">
      <ul role="group">
        <li role="option" data-value="1">Option 1</li>
        <li role="option" data-value="2">Option 2</li>
      </ul>
    </li>
  </ul>
</div>
```

#### SPA usage

```javascript
let sl = new Select();

const el = document.getElementById("mySelect");
el.addEventListener("ui-select-change", (e) => {
  console.log(e.detail.value);
});

sl.setValue(el, "name");

// Destroy before unmounting, reinitialize on mount
sl.destroy();
sl = new Select();
```

<p align="center">
  <img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/select-UI.png" alt="Select Preview" width="700">
</p>
