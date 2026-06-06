# Known Issues

Tracked defects found during code analysis. Severity: 🔴 critical · 🟠 major · 🟡 minor · 🟢 cosmetic.

## ✅ 🔴 Theme CSS imports were broken by the `exports` allowlist — FIXED

`package.json` `exports` only declared `"./style.css"`. When `exports` is present it acts
as an allowlist, so every other subpath is blocked. README documented
`import '@popovandrii/ui-elements/theme-light.css'`, which failed with
`ERR_PACKAGE_PATH_NOT_EXPORTED`. The theme files ship in `dist` (via `files: ["dist"]`)
but were unreachable through the package subpath.

**Fixed:** all four theme files are now declared in `exports`
(`theme-light`, `theme-dark`, `theme-light-neon`, `theme-dark-neon`).

## 🟠 Switch: keyboard ignores the disabled state

`src/Switch.ts` (keydown handler) is always attached, and `ArrowRight`/`ArrowLeft` set
`checkbox.checked` directly. Programmatic assignment works even on a disabled checkbox.
Only `tabindex="-1"` mitigates this; there is no logical disabled check, unlike the click
path which is guarded by a capture-phase handler.

## 🟡 Switch: inconsistent events between input methods

The click path dispatches a native `change` event and triggers ripple; the keyboard path
dispatches only the custom event, with no native `change` and no flash/ripple. Behavior
differs depending on how the user interacts.

## 🟡 Select: dead argument passed to `forEach`

In `event()` the `main.forEach(callback, { signal })` call passes `{ signal }` as the
second argument, but `forEach`'s second argument is `thisArg`, not an options object. It is
silently ignored (harmless but misleading).

## 🟡 Select: DOM thrash in search filtering

On every search keystroke all `li` items are removed (`li.remove()`) and re-appended.
Works, but causes unnecessary reflow on large lists. Also uses a nested
`.${optionsList} ul` selector queried from within `optionsList` itself.

## 🟢 Typos in public-facing surface

`costom` (custom) appears in README and method names (`costomEvent`); also `dbug`,
"labals", "defolt", "colapse", "multiply". Private methods are cosmetic, but README is
user-visible.

## ✅ 🟢 README was stale — FIXED

README header said "Version 0.0.31" while `package.json` is `0.1.3`, had `costom` typos,
wrong theme filenames (`theme-neon-dark.css`) and a missing `Button` import. The README has
been rewritten and now reflects the current API, themes and Docker workflow.

## 🟢 Select: redundant selector scope

`event()` queries `.${main} input[type='hidden']` from an element that is already
`.UIselect`. It works per the querySelector spec (the context element can match non-final
compound selectors), but the scope can be simplified to `input[type='hidden']`.

## 🟢 Inconsistent privacy style

`Button`/`ButtonGroup` use real `#private` members; the other components use TS `private`.

## 🟢 Double initialization of `abortController`

All components assign `abortController` both in the field initializer and again in
`event()` — one redundant assignment.

## 🟢 SpinBox: `data-step` naming is misleading

`data-step` actually means "number of decimal places" (used via `toFixed(step)` and
`Math.pow(10, step)`), not the increment step. Also `step > 100` throws `RangeError` from
`toFixed`.

## 🟢 Minimal test coverage

`playground/SpinBox.test.ts` only covers `getValidDataNumber`. No tests for
`destroy()`/re-init, events, or Select/Switch/ButtonGroup. Tests live in `playground/`
rather than `src/` or a `tests/` directory.

## 🟢 Implausible devDependency versions

`eslint ^10`, `typescript ~6.0`, `vite ^8`, `vitest ^4`, `jsdom ^29` are far ahead of
common releases; the combination may be hard to install or untested. Verify the lockfile
resolves cleanly inside the Docker container.
