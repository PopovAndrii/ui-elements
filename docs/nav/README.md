# Nav (`UInav`)

A navigation bar that turns into a burger-driven drawer on narrow screens.

Above the breakpoint it is a plain flex row. Below it, `.UInav__panel` slides out
from the side as a **modal** drawer: the page behind it is inert, the body cannot
scroll, `Escape` closes, and `Tab` is trapped inside the bar.

The bar itself never goes away. That is the point of `.UInav__pinned` — a logo, a
cart, an avatar can stay visible and clickable at every width, drawer open or
closed.

---

## Markup

```html
<nav class="UInav UInav--sticky" aria-label="Main">
  <a class="UInav__logo" href="/">◈ Acme</a>

  <!-- Row on the bar, drawer on mobile. Never duplicated, never moved. -->
  <div class="UInav__panel">
    <ul class="UInav__start">
      <li><a class="UInav__link" href="/docs" aria-current="page">Docs</a></li>
      <li><a class="UInav__link" href="/pricing">Pricing</a></li>
    </ul>

    <div class="UInav__end">
      <a class="UInav__link" href="/login">Log in</a>
      <button class="UIb primary" type="button" data-value="signup">Sign up</button>
    </div>
  </div>

  <!-- Always on the bar, at every width. -->
  <div class="UInav__pinned">
    <button class="UIb" type="button" data-value="cart">
      <span class="UIb__icon">🛒</span>
      <span class="UIb__label ui-mobile-hide">Cart</span>
    </button>
  </div>

  <button class="UInav__toggle" type="button">
    <span class="UInav__burger"></span>
  </button>
</nav>
```

```ts
import { Nav } from "@popovandrii/ui-elements";

new Nav();
```

That is the whole setup. The backdrop element, the toggle's `type`, its
`aria-expanded` / `aria-controls` / `aria-label`, and the panel's `id` are all
filled in for you.

---

## The one rule to internalise

**`.UInav__panel` *is* the drawer.** It is not a desktop layout that gets copied
into a mobile menu — below the breakpoint that same element becomes
`position: fixed` and slides in. Nothing is cloned and no node is ever moved, so
listeners, focus, and the state of any component inside it survive a resize
untouched.

The consequence is structural: **CSS cannot lift a child out of a fixed
container.** So anything that must stay on the bar while the drawer is open has
to live *outside* the panel — that is `.UInav__pinned`. "Pinned" is a place in
the DOM, not a class you sprinkle on an element.

Where things land:

| Slot | On the bar (wide) | In the drawer (narrow) |
|---|---|---|
| `__logo` | far left | stays on the bar |
| `__start` | left, after the logo | top of the drawer |
| `__end` | pushed to the right | **bottom** of the drawer |
| `__pinned` | right, before the toggle | stays on the bar |
| `__toggle` | hidden | the burger / close button |

---

## Classes

| Class | Purpose |
|---|---|
| `UInav` | the bar (put it on a `<nav>`; a `role="navigation"` is added if you don't) |
| `UInav--sticky` | pin the bar to the top of the viewport |
| `UInav--auto-hide` | with `--sticky`: slide the bar away going down the page, bring it back going up — see below |
| `UInav--open` | drawer is open — set by the manager, don't write it by hand |
| `UInav--hidden` | the bar is slid out of view — set by the manager, don't write it by hand |
| `UInav__logo` | brand slot, never collapses |
| `UInav__panel` | the row that becomes the drawer |
| `UInav__start` / `UInav__end` | slots inside the panel |
| `UInav__pinned` | always on the bar |
| `UInav__toggle` | the burger button |
| `UInav__burger` | the three bars; morphs into a cross when open |
| `UInav__link` | a nav link (`aria-current` styles the active one) |
| `UInav__backdrop` | the scrim — created for you unless you write one yourself |

---

## Custom properties

Set them on `.UInav` (or anywhere above it).

| Property | Default | What it does |
|---|---|---|
| `--n-drawer-w` | `90%` | drawer width. `min(90%, 22rem)` if you don't want a 690px-wide menu on a tablet |
| `--n-backdrop` | `rgb(0 0 0 / 45%)` | the scrim behind the drawer |
| `--n-h` | `3.5rem` | bar height |
| `--n-z` | `900` | above the page, below Toast's `9999` |
| `--n-speed` | `0.25s` | slide/fade duration |
| `--n-gap`, `--n-pad` | `0.5rem`, `0.75rem` | spacing |
| `--n-50` … `--n-950` | grey palette | colours, same shade ladder as every other component |
| `--n-bp` | `576px` | **read-only.** Published so `Nav.ts` can match the stylesheet — see below |
| `--n-top` | — | **written by the manager** at open time; the drawer's top edge |

---

## Auto-hide

A sticky bar buys permanent reach with permanent screen: on a phone it is a
strip of chrome sitting on top of every paragraph the reader came for.
`UInav--auto-hide` gives the screen back without giving up the reach — the bar
slides its own height out of view while the reader is going *down* the page, and
comes back on the first scroll *up*, wherever they are.

```html
<nav class="UInav UInav--sticky UInav--auto-hide" aria-label="Main">
```

It layers on top of `--sticky` and needs it: a bar that scrolls away on its own
has nothing to hide. The bar stays in flow and stays `sticky` — only a
`transform` moves, so nothing below it reflows and the drawer still hangs off the
bar's real position.

Three rules are baked in, and they are the difference between this and a bar that
twitches:

- **A 6px threshold.** Momentum, rubber-band and the jump the browser makes when
  focus lands off-screen are not a decision to turn around. Below the threshold
  the bar sits still — and the reading is *not* reset, so slow deliberate
  scrolling still accumulates into one.
- **Nothing happens at the top of the page.** Until the page has scrolled past
  the bar's own height, the bar is still in its own place and has nothing to hide.
- **The bar never leaves while the drawer is open.** The drawer hangs off it and
  the button that closes the drawer is *on* it. Opening the drawer brings a hidden
  bar back first, then measures it.

`prefers-reduced-motion: reduce` drops the transition; the class still toggles, so
the bar appears and disappears without the slide.

---

## The breakpoint

`$bp-nav` is **576px** — its own breakpoint, not `$bp-md`. By 768px a bar has room
to spare and a burger there is pure friction; 480px (`$bp-sm`) is already too tight
for a logo plus pinned controls plus a nav row.

A media query cannot read a CSS custom property, so **the breakpoint is
compile-time**. On the prebuilt `dist/style.css` you cannot retune it without
building the SCSS yourself:

```scss
// your.scss
@use "@popovandrii/ui-elements/src/scss/var" with ($bp-nav: 640px);
```

`.UInav` re-publishes the value as `--n-bp`, and `Nav.ts` reads it back with
`getComputedStyle`. That way the JS breakpoint and the media queries can never
drift apart — there is no second copy of the number to forget.

---

## JavaScript

```ts
const nav = new Nav(selectors?, debug?, options?);
```

| Option | Default | |
|---|---|---|
| `root` | `document` | limit scanning to a subtree |
| `observe` | `false` | debounced `MutationObserver` re-scan |
| `closeOnNavigate` | `true` | close the drawer when a link inside the panel is clicked |

`closeOnNavigate` matters more than it sounds: without it, a hash or SPA
navigation leaves the drawer covering the very view it just navigated to.

| Method | |
|---|---|
| `open(nav)` / `close(nav)` / `toggle(nav)` | drive the drawer |
| `isOpen(nav)` | `boolean` |
| `scan()` | bind new `.UInav`s (safe to call repeatedly) |
| `destroy()` | release scan-scoped listeners; manager stays reusable |
| `dispose()` | `destroy()` + the lifetime-scoped `Escape` / `Tab` / resize listeners |

Only one drawer is open at a time; opening a second closes the first.

### Events

Both bubble, and carry `detail: { id }` — the nav element's `id`.

```ts
document.addEventListener("ui-nav-open", (e) => console.log(e.detail.id));
document.addEventListener("ui-nav-close", (e) => console.log(e.detail.id));
```

---

## Accessibility

Handled for you:

- the toggle is a `<button type="button">` with `aria-expanded` and `aria-controls`;
- the closed drawer is `visibility: hidden` — out of the tab order and out of the
  accessibility tree;
- while open: the rest of the page gets `inert`, body scroll is locked (the
  scrollbar gutter is paid back as padding, so nothing jumps sideways), `Escape`
  closes, and focus returns to the toggle;
- `Tab` is trapped across **the whole bar**, not just the panel — the close button
  and the pinned controls live outside the panel, and trapping them out of reach
  would strand the user inside the drawer;
- `prefers-reduced-motion` drops the slide and fade.

Two deliberate exceptions:

- **Toasts are never inerted.** They outrank the drawer visually (`z-index: 9999`)
  and can arrive while it is open; inerting them would render a live notification
  nobody can dismiss.
- **An `inert` you set yourself is left alone.** The manager only removes the
  `inert` it added.

---

## Putting other components in the bar

The slots take components, not just links — a SpinBox, a ButtonGroup, a Select, a
Switch. Everything in this library is `$h-base` (2.5rem) tall, so the bar row
lines up on its own, and the drawer needs no help from you either: `.UInav` puts
the two components that carry a stand-alone width (`.UIselect` at 12rem, `.UIsp`
at 13rem) on the slot's width *below the breakpoint only*, and leaves them their
own above it. No `.expand`, no per-page override.

```html
<div class="UInav__panel">
  <ul class="UInav__start">
    <li><div class="UIsp sm" role="spinbutton">…</div></li>
    <li><div class="UIbg" role="radiogroup">…</div></li>
    <li><a class="UInav__link" href="/docs">Docs</a></li>
  </ul>

  <div class="UInav__end">
    <div class="UIselect sm" role="listbox" aria-label="Language">…</div>
    <button class="UIb primary" type="button">Sign in</button>
  </div>
</div>

<!-- Outside the panel: reachable with the drawer open. -->
<div class="UInav__pinned">
  <div class="UIsw xsm" role="switch">…</div>
</div>
```

Two things the nav fixes for you, worth knowing because they explain the rules:

- Select and SpinBox ship `align-self: end` — that is what bottom-aligns them with
  a `.UIlabel` caption in a form row. A nav slot is not a form row, so the bar puts
  them back on its centreline.
- A component's own palette wins in the slots (`.UIb primary`, `.UIsw success`).
  They do **not** inherit `--n-*`, and shouldn't: an accent control that took the
  bar's colours would dissolve into it.

### Select in the drawer

It works. The option list is absolutely positioned against its host, sized to the
host's width, and flips upward on its own when it is near the drawer's floor — so
in `__end`, where it usually lands, it opens up into the drawer instead of down
through it.

What it can't do is escape the panel: the drawer is `overflow-y: auto`, so a list
longer than the space left above the control scrolls *with* the drawer rather than
overflowing onto the page. Keep drawer selects short, or give the list its own
`max-height`.
