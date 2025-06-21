# UI elements

TypeScript-based NPM plugin.
The plugin includes interface elements with specific properties. 
UI elements that contain a large share of JavaScript.

Currently implemented:<br>
<b>Spin-Box</b> This is a field with two buttons.<br> 
- the ability to set the minimum and maximum value
- the number of digits after the decimal point
- accelerated increment when holding down the `Shift` key
- setting the value directly in the field and increment using `arrows`
- value validation
- accessibility in accordance with the `A11Y` standard
- colors (danger primary...) and markup (sm lg radius-none)
- setting a custom CSS selector

<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/spinBox.png" alt="SpinBox Preview" width="672">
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
$ npm info @popovandrii/ui-elements@0.0.1
```

The './playground' folder for viewing in a browser