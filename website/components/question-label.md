# QuestionLabel — HTML & CSS

A small “?” help icon with a hover/focus tooltip (`.UIql`). The CSS tooltip
works on its own; the JS helper adds **viewport-aware auto-flipping** so a bubble
near an edge opens inward (and below, if there's no room above) instead of
overflowing.

> Wiring up the auto-flip in JS is on the
> [JavaScript](/components/question-label-js) page.

## Live example

<QuestionLabelDemo />

## Markup

The icon is a `.UIql` element with a `.UIql__text` bubble inside. It inherits the
surrounding component's theme, so it works anywhere — next to a label, inside a
SpinBox, etc. The bubble may contain HTML, including links:

```html
<span>
  Password
  <span class="UIql" tabindex="0" aria-label="Help">
    <span class="UIql__text" role="tooltip">
      Use at least 8 characters, including a number.
    </span>
  </span>
</span>
```

## Minimal markup

Just the icon and its bubble — drop the surrounding label text:

```html
<span class="UIql" tabindex="0" aria-label="Help">
  <span class="UIql__text" role="tooltip">Short hint.</span>
</span>
```

## Click to open

By default the bubble opens on hover **or** focus. Add `UIql--click` to drop the
hover trigger so it opens **only on click** — clicking the icon focuses it (which
opens the bubble), and clicking away closes it. Pure CSS, no JS option needed;
edge-flipping, links and animation all behave the same.

```html
<span class="UIql UIql--click" tabindex="0" aria-label="Help">
  <span class="UIql__text" role="tooltip">Opens only on click.</span>
</span>
```

## Standalone stylesheet

Need only the tooltip? Import `question-label.css` instead of the full
`style.css` — it carries the default palette, so it works on its own and with
any `theme-*.css`:

```ts
import '@popovandrii/ui-elements/question-label.css'
import '@popovandrii/ui-elements/theme-dark.css' // optional, with <html data-theme="dark">
```

## Alignment modifiers

Set the open direction manually with these classes — the JS helper just toggles
them for you based on available space:

| Class | Effect |
| ----- | ------ |
| `UIql--left`  | open to the left |
| `UIql--right` | open to the right |
| `UIql--down`  | open below the icon |
| `UIql--click` | open on click only (no hover) |
