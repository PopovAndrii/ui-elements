# ButtonGroup — HTML & CSS

A segmented control — a styled radio group. Single selection, full ARIA radio
keyboard support (<kbd>←</kbd>/<kbd>→</kbd>/<kbd>↑</kbd>/<kbd>↓</kbd> move and
select, skipping disabled options).

> Wiring it up in JS (init, events, API, Vue) is on the
> [JavaScript](/components/button-group-js) page.

## Live example

<ButtonGroupDemo />

## Markup

A `.UIbg` container holds pairs of `.UIbg-input` (radio) + `.UIbg-btn` (its
label). Set `checked` on the default option, `disabled` on any you want inert:

```html
<div class="UIbg primary border" role="radiogroup" aria-label="View mode">
  <input type="radio" class="UIbg-input" value="list" name="view" id="v-list" checked />
  <label class="UIbg-btn" for="v-list">List</label>

  <input type="radio" class="UIbg-input" value="grid" name="view" id="v-grid" />
  <label class="UIbg-btn" for="v-grid">Grid</label>

  <input type="radio" class="UIbg-input" value="table" name="view" id="v-table" disabled />
  <label class="UIbg-btn" for="v-table">Table</label>
</div>
```

## Minimal markup

The smallest working group — no color, no border:

```html
<div class="UIbg" role="radiogroup" aria-label="Choice">
  <input type="radio" class="UIbg-input" value="a" name="choice" id="c-a" checked />
  <label class="UIbg-btn" for="c-a">A</label>

  <input type="radio" class="UIbg-input" value="b" name="choice" id="c-b" />
  <label class="UIbg-btn" for="c-b">B</label>
</div>
```

## Modifier classes

Add these to the `.UIbg` container (combine freely, e.g.
`class="UIbg success lg r-round border"`):

| Group | Classes | Default |
| ----- | ------- | ------- |
| Color | `primary` · `danger` · `info` · `success` · `warning` | gray (none) |
| Size  | `sm` · `lg` | base (none) |
| Shape | `r-0` (square) · `r-round` (pill) | base radius |
| Gap   | `g-0` (joined) · `g-1` (spaced) | base |
| Layout | `vertical` · `border` | horizontal |

::: warning Each group needs its own `name` + unique `id`s
Radio inputs that share a `name` form **one** group, and duplicate `id`s break
the `label[for]` links. Give every ButtonGroup a distinct `name` and unique
`id`s.
:::
