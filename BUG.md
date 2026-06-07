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

## ✅ 🟠 Switch: keyboard ignores the disabled state — FIXED

`src/Switch.ts` (keydown handler) was always attached, and `ArrowRight`/`ArrowLeft` set
`checkbox.checked` directly. Programmatic assignment worked even on a disabled checkbox.
Only `tabindex="-1"` mitigated this; there was no logical disabled check, unlike the click
path which is guarded by a capture-phase handler.

**Fixed:** the keydown handler now bails out early when `checkbox.disabled` is true.

## ✅ 🟡 Switch: inconsistent events between input methods — FIXED

The click path dispatched a native `change` event and triggered ripple; the keyboard path
dispatched only the custom event, with no native `change` and no flash/ripple. Behavior
differed depending on how the user interacted.

**Fixed:** the keyboard path now mirrors the click path — it dispatches a native `change`
event (so the shared listener updates `aria-checked` and fires the custom event) and plays
the ripple, acting only on a real state change.

## ✅ 🟡 Select: dead argument passed to `forEach` — FIXED

In `scan()` the `main.forEach(callback, { signal })` call passed `{ signal }` as the
second argument, but `forEach`'s second argument is `thisArg`, not an options object. It was
silently ignored (harmless but misleading).

**Fixed:** the dead `{ signal }` argument has been removed from the `forEach` call.

## ✅ 🟡 Select: DOM thrash in search filtering — FIXED

On every search keystroke all `li` items were removed (`li.remove()`) and re-appended,
causing unnecessary reflow on large lists. It also used a nested `.${optionsList} ul`
selector queried from within `optionsList` itself.

**Fixed:** filtering now toggles `li.hidden` in place instead of detaching/re-attaching
nodes (no reflow churn, redundant nested selector gone). A `&[hidden] { display: none }`
rule was added in `_select.scss` so the toggle overrides the items' `display: flex`.

## ✅ 🟢 Typos in public-facing surface — FIXED

`costom` (custom) appeared in method names (`costomEvent`) and log strings; also `dbug`,
"labal(s)", "defolt", "colapse", "multiply", and a `YouUniqueId` error message.

**Fixed:** `costomEvent` → `customEvent`, the `dbug` constructor param/field → `debug`
(positional arg, no caller breakage), and the comment/string typos corrected
(`default`, `label`, `collapse`, `multiple`, `YourUniqueId`). README was already clean.

## ✅ 🟢 README was stale — FIXED

README header said "Version 0.0.31" while `package.json` is `0.1.3`, had `costom` typos,
wrong theme filenames (`theme-neon-dark.css`) and a missing `Button` import. The README has
been rewritten and now reflects the current API, themes and Docker workflow.

## ✅ 🟢 Select: redundant selector scope — FIXED

`scan()` queried `.${main} input[type='hidden']` from an element that is already
`.UIselect`. It worked per the querySelector spec (the context element can match non-final
compound selectors), but the scope was redundant.

**Fixed:** simplified to `input[type='hidden']`.

## ✅ 🟢 Inconsistent privacy style — FIXED

`ButtonGroup` used a real `#private` member (`#ripple`) while every other component
(including `Button`) uses TS `private`.

**Fixed:** `#ripple` → `private ripple` in `ButtonGroup`, so all components now use TS
`private` consistently.

## ✅ 🟢 Double initialization of `abortController` — OBSOLETE

Reported when components reassigned `abortController` inside `event()` in addition to the
field initializer. After the `event()` → `scan()` refactor this no longer happens: `scan()`
only reads `this.abortController.signal`. The only remaining assignments are the field
initializer (first `scan()` from the constructor) and `destroy()` (a fresh controller for
re-scan after `abort()`) — both necessary, not redundant.

## ✅ 🟢 SpinBox: `data-step` naming is misleading — FIXED

`data-step` actually means "number of decimal places" (used via `toFixed(step)` and
`Math.pow(10, step)`), not the increment step. Also `step > 100` threw `RangeError` from
`toFixed`.

**Fixed:** added a clearer `data-decimals` attribute (preferred) that takes precedence,
keeping `data-step` as a legacy alias for backward compatibility. The value is now floored
to an integer and clamped to `toFixed`'s valid range `[0, 100]`, so large values no longer
throw `RangeError`. Added a comment documenting the decimal-places meaning.

## ✅ 🟢 Minimal test coverage — FIXED

`playground/SpinBox.test.ts` only covered `getValidDataNumber`. No tests for
`destroy()`/re-init, events, or Select/Switch/ButtonGroup.

**Fixed:** added `Select.test.ts`, `Switch.test.ts`, `ButtonGroup.test.ts`,
`Button.test.ts` and extended `SpinBox.test.ts`. Coverage now includes `destroy()`+`scan()`
re-init for every component, custom-event emission, disabled handling, and regression tests
for each fix above (Select outside-click survival, Select search hidden-toggle, Switch
keyboard disabled/native-change, SpinBox decimals clamp). Suite went from 9 to 38 tests.
(Tests still live in `playground/` per the existing convention.)

## ✅ 🟢 Implausible devDependency versions — VERIFIED

`eslint ^10`, `typescript ~6.0`, `vite ^8`, `vitest ^4`, `jsdom ^29` looked far ahead of
common releases, raising doubts about installability.

**Verified:** all of them resolve and install cleanly inside the Docker container
(Node 24.13.0) — `eslint@10.3.0`, `typescript@6.0.3`, `vite@8.0.11`, `vitest@4.1.5`,
`jsdom@29.1.1` — and `npm run lint`, `npm run build`, `npm run test` all pass. No action
needed.



## ✅ 🟡 Select: Tab traps focus inside an open select with a search box — FIXED

The `itemArrow` keydown handler ran `if (search) search.focus()` on every key, including
`Tab`. While the list is open the search input is focusable, so each `Tab` press yanked
focus straight back into it — focus could not leave the component until an option was chosen
(which closes the list, making the hidden search input unfocusable again). Affected every
select with a `UIselect-options__search` box; selects without search were unaffected.

**Fixed:** the keydown handler now intercepts `Tab` first — it closes the list and returns
without calling `search.focus()` or `preventDefault()`, letting the browser move focus
naturally.

## ✅ 🟠 Select: outside-click listener dies after first `destroy()`+`scan()` — FIXED

`initGlobalListener()` was bound with `{ signal: this.abortController.signal }` and only
called in the constructor. `destroy()` calls `this.abortController.abort()` (removing all
listeners, including the global one) and creates a fresh controller, while `scan()` only
re-binds per-element listeners and never re-calls `initGlobalListener`. Result: the first
`destroy()`+`scan()` cycle (a normal refresh on SPA re-render) permanently killed
close-on-outside-click.

**Fixed:** the global listener now uses a separate, lifetime-scoped
`globalAbortController` that `destroy()` leaves intact, so outside-click closing survives
rebind cycles. A new `dispose()` method does the full teardown (`destroy()` plus aborting
`globalAbortController`) for when the manager is permanently torn down.

