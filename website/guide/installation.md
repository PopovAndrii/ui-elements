# Installation

## Install

```sh
npm install @popovandrii/ui-elements
```

## Import the styles

The components are unstyled until you load a stylesheet. Import the base
component styles (ships a sensible light/dark default), and optionally an
explicit theme:

```ts
import '@popovandrii/ui-elements/style.css'

// Optional explicit themes (set <html data-theme="dark">, etc.)
// import '@popovandrii/ui-elements/theme-dark.css'
// import '@popovandrii/ui-elements/theme-light-neon.css'
```

Using only one or two components? Each has its own stylesheet —
`button.css`, `button-group.css`, `label.css`, `nav.css`, `question-label.css`,
`select.css`, `spin-box.css`, `switch.css`, `toast.css` — to import instead of
`style.css`. Each one is self-contained (default palette included) and works
with the same `theme-*.css` files:

```ts
import '@popovandrii/ui-elements/switch.css'
import '@popovandrii/ui-elements/question-label.css'
```

See [Theming](/guide/theming) for the six built-in themes, the OS-dark default,
and runtime switching.

## Import and initialize a component

```ts
import { SpinBox } from '@popovandrii/ui-elements'

const spin = new SpinBox()

// Later, when the markup goes away (SPA route change):
spin.destroy()
```

That's it — render the matching markup (see each component page) and the
manager does the rest.
