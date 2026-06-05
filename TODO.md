# TODO

Planned features and improvements. Add new items here as they come up.

## Planned

- **Default theme (zero-config single theme).** Currently colors only apply inside an
  element with a matching `data-theme="..."` attribute; `style.css` carries no defaults, so
  even using one theme requires setting `data-theme`. Make `light` the implicit default by
  scoping it to `:root` as well — e.g. `:root, [data-theme="light"] { ... }` in
  `src/scss/themes/_light.scss`. Then `style.css` + `theme-light.css` would render correctly
  with no `data-theme` set, while switching to other themes via `data-theme` still works.

## Ideas / backlog

- _(empty)_

## Done

- _(empty)_
