# UI elements

TypeScript-based NPM plugin.
The plugin includes interface elements with specific properties. 
UI elements that contain a large share of JavaScript.

## add JS
```js
import { SpinBox } from '@popovandrii/ui-elements';
```
Connection with `standard styles` from the package by element name.
```js
new SpinBox();
```
Connection with `custom styles` from a package by element name.
```js
new SpinBox({
  main: "You-costom-class",
  btn: "You-costom-class__btn",
  input: "You-costom-class__input",
  disabledBtn: "You-costom-class__disabled",
});
```

Abbreviation of the base (main) class of each element:<br>
`UIsp`, UIdd, UIsch ...  (`UI + Spin-Box`, UI + Drop-Down, UI + Switch ...)<br>
`<div class="UIsp">...</div>`

## add Style
```js
import '@popovandrii/ui-elements/style.css';
```
*** You can not include styles from the package. Use your own styles.

Abbreviation of the base (main) class of each element:<br>
`UIsp`, UIdd, UIsch ...  (`UI + Spin-Box`, UI + Drop-Down, UI + Switch ...)<br>
`<div class="UIsp">...</div>`

### UI Elements
#### Spin-Box
 This is a field with two buttons.<br> 
- the ability to set the minimum and maximum value
- the number of digits after the decimal point
- accelerated increment when holding down the `Shift` key
- setting the value directly in the field and increment using `arrows`
- value validation
- accessibility in accordance with the `A11Y` standard
- colors (danger primary...) and markup (sm lg radius-none)
- setting a custom CSS selector

```html
  <div class="UIsp lg" data-step="0" data-min="10" data-max="15" role="spinbutton" tabindex="0"
    aria-label="Numeric input">
    <button class="UIsp__btn" type="button" aria-label="Decrease value">
      <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
        <path d="M1 7h14v2H1" />
      </svg>
    </button>
    <input class="UIsp__input" id="id-unique" type="text" value="" aria-hidden="true"
      inputmode="decimal">
    <button class="UIsp__btn" type="button" aria-label="Increase value">
      <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
        <path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" />
      </svg>
    </button>
  </div>
```
Important field <br>
`data-step="0"` - number of digits after the decimal point  (0 = 0; 3 = 0.000; 5 = 0.00100) <br>
`data-min="10"` - minimum value <br>
`data-max="15"` - maximum value <br>

Additional styles <br>
size: lg sm `class="UIsp lg"`<br>
colors: `danger` `info` `success` `primary` `warning` `class="UIsp success"`<br>
radius: radius-none  `class="UIsp radius-none"`<br>

<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/spinBox-UI.png" alt="SpinBox Preview" width="672">
</p>

#### Switch UI

```html
  <div class="UIswitch lg" role="radiogroup" tabindex="0">
    <div class="UIswitch-label">Status:</div>
    <div class="UIswitch-group">
      <input type="radio" id="on" name="btn0">
      <label for="on">on</label>
      <input type="radio" id="off" name="btn0" checked>
      <label for="off">off</label>
      <span class="slider"></span>
    </div>
  </div>
```
One of the `input` fields must be set to `checked`<br>
The `<div class="UIswitch-label">Status:</div>` field can be omitted.<br>
`aria-label` will be installed automatically.


<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/switch-UI.png" alt="Switch Preview" width="672">
</p>


# Information for Developers
```sh
git clone git@gitlab.com:AndreyPopov/ui-elements.git && cd ui-elements
```

```sh
docker compose up -d --build
```

```sh
docker compose exec vite-dev sh
```

```sh
$ npm install
$ npm run build # Compile the project into the ./dist folder.
$ npm run dev # Work on the project 
$ npm run lint  
$ npm run format
$ npm publish --access public
$ npm info @popovandrii/ui-elements@0.0.x
$ npm install @popovandrii/ui-elements@latest
```

The './playground' folder for viewing in a browser