# UI elements
Version 0.0.31

TypeScript-based NPM plugin.
The plugin includes interface elements with specific properties. 
UI elements that contain a large share of JavaScript.

## add JS
```js
import { SpinBox, Switch, Select, ButtonGroup } from '@popovandrii/ui-elements';
```
Connection with `standard styles` from the package by element name.
```js
new SpinBox(); 
new Switch();
new Select();
new ButtonGroup({}, true); // debug mode
```
Connection with `custom styles` from a package by element name.
```js
new SpinBox({
  main: "You-costom-class",
  btn: "You-costom-class__btn",
  input: "You-costom-class__input",
  disabledBtn: "You-costom-class__disabled",
});

new Switch({ 
  main: "You-costom-class", 
  label: "You-costom-class-label" 
});

new Select({
  idPrefix: "UI-option-",
  main: "UIselect",
  selected: "UIselect-selected",
  arrow: "UIselect-arrow",
  optionsList: "UIselect-options",
  search: "UIselect-options__search",
  items: "UIselect-options__items",
  excludedItems: ["divider", "test"], // class="costom"
});

new ButtonGroup({ 
  main: "UIbg", 
  btn: "UIbg-btn", 
  input: "UIbg-input" 
  });
```

## Example for NodeJS + Express (index.umd.js + style.css)
```sh
npm install @popovandrii/ui-elements@latest
```
```js
// app.js 
app.use(
  '/ui-elements/css',
  express.static(path.join(__dirname, 'node_modules/bootstrap/dist/css'))
);
app.use(
  '/ui-elements/js',
  express.static(path.join(__dirname, 'node_modules/@popovandrii/ui-elements/dist'))
);
```
```html
<!-- you template ...ejs   -->
</head>
  <script src="/ui-elements/js/index.umd.js"></script>
  <link rel='stylesheet' href="/ui-elements/js/style.css" />
  <link rel='stylesheet' href="/ui-elements/js/theme-dark.css" />
  <!-- <link rel='stylesheet' href="/ui-elements/js/theme-light.css" /> -->
  <!-- <link rel='stylesheet' href="/ui-elements/js/theme-neon-dark.css" /> -->
  <!-- <link rel='stylesheet' href="/ui-elements/js/theme-neon-light.css" /> -->
</head>

<!-- usually connected with a separate template -->
<div class="UIsp" data-step="<%= step %>" data-min="<%= min %>" data-max="<%= max %>" role="spinbutton" tabindex="0"
  aria-label="Numeric input">
  <div class="UIsp-label"><%= label %></div>
  <button class="UIsp__btn" type="button" aria-label="Decrease value">svg icon</button>
  <input class="UIsp__input" id="<%= id %>" type="text" value="<%= min %>" aria-hidden="true" inputmode="decimal">
  <button class="UIsp__btn" type="button" aria-label="Increase value">svg icon</button>
</div>

<script>
  // the constructor can contain an object with your custom style
  new UiElements.SpinBox();
  new UiElements.Switch();
  new UiElements.Select();;
</script>
```

## add Style
```js
import '@popovandrii/ui-elements/style.css';
// 4 design styles available.
// theme-dark.css theme-neon-dark.css theme-neon-light.css
import '@popovandrii/ui-elements/theme-light.css';
```

Abbreviation of the base (main) class of each element:<br>
`UIsp`, UIdd, UIsw ...  (`UI + Spin-Box`, UI + Drop-Down, UI + Switch ...)<br>
`<div class="UIsp">...</div>`

### UI Elements


### Button group UI
<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/button-group-UI.png" alt="Switch Preview" width="700">
</p>

#### [Button group README (radio)](/docs/button-group-radio/README.md)

### Button UI
<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/button-UI.png" alt="Switch Preview" width="700">
</p>

#### [Button README (button)](/docs/button/README.md)

### Switch UI
<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/switch-UI.png" alt="Switch Preview" width="700">
</p>

#### [Switch README (input)](/docs/switch/README.md)

### SpinBox UI
<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/spinBox-UI.png" alt="Switch Preview" width="700">
</p>

#### [SpinBox README (button -> input)](/docs/spinBox/README.md)

#### Select UI

<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/select-UI.png" alt="Switch Preview" width="700">
</p>

#### [Select README](/docs/select/README.md)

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
$ npm run test # Vtest
$ npm run lint  
$ npm run format
$ npm install # before publishing the package (generation of the package-lock.json file)
$ npm login
$ npm publish --access public
$ npm info @popovandrii/ui-elements@0.0.x
$ npm install @popovandrii/ui-elements@latest
```

The `./playground` folder for viewing in a browser