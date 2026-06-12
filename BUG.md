# Known Issues

Tracked defects found during code analysis. Severity: 🔴 critical · 🟠 major · 🟡 minor · 🟢 cosmetic.

## ✅ SpinBox: negative values require an explicit opt-in — BY DESIGN, option added

Positive-only behavior is intentional: `adjust()` forces `Math.abs` and the keydown
filter blocks the `-` key so values cannot accidentally walk below zero.

**Added:** a `data-negative` attribute as the explicit opt-in. With it, `Math.abs` is
skipped, a single leading `-` can be typed, and a lone `-` left in the input falls
back to `min` on change. Must be combined with a negative `data-min` (min defaults to
`0`, which clamps negatives away). Covered by tests and documented in
`docs/spinBox/README.md`.

> Note: the different hold-repeat intervals ("+" 150 ms, "−" 100 ms) are **intentional**
> — after overshooting with the faster "+" (especially with Shift), the "−" cadence is
> tuned for precise repositioning. Not a defect.

## ✅ 🟠 SpinBox: hold-to-repeat event/step bugs (release, drag-off, min/max) — FIXED

Three related defects, all rooted in the change event being emitted only by the final
`click`:

1. **Extra step on release** — `mouseup` ran `stopTimer()` (sets `timerId = null`)
   before the browser fired `click`, whose `if (timerId === null)` guard then passed:
   releasing a hold applied one extra increment.
2. **Lost event on drag-off** — ending a hold with `mouseleave` stopped the timer
   silently: the value had changed but `ui-spinbox-change` was never emitted.
3. **Reaching min/max mid-hold** — when a tick hit the boundary, `state()` disabled
   the held button; the browser dispatches **no** events on a disabled button
   (no `click` → no event, and no `mouseup`/`mouseleave` either → `stopTimer()` never
   ran and the interval kept ticking until the next press of the other button).

**Fixed:** the hold path now owns its event. Each tick sets a `holdTicked` flag;
`stopTimer()` emits `ui-spinbox-change` once if the hold changed the value; the
trailing `click` consumes the flag instead of applying an extra step; and the tick
itself calls `stopTimer()` when it sees the held button became disabled (boundary
reached), so the timer cannot run away. Both buttons are wired through one
`bindButton()` helper (cadences stay intentionally different: "+" 150 ms, "−"
100 ms). `mouseout` was dropped from the stop-listeners — it fired when the pointer
crossed onto the button's own `<svg>` icon, cancelling the hold mid-press;
`mouseleave` covers actually leaving the button. Covered by 4 fake-timer tests.

## ✅ 🟠 ButtonGroup: clicking a disabled option marks it checked — FIXED

The label (`.UIbg-btn`) click handler unconditionally set `aria-checked="true"` and
focused the button; the disabled `<input>` never fires, so the visual/ARIA state
desynced from the real value. CSS shows `cursor: not-allowed` on
`:disabled + .UIbg-btn` but does not block pointer events.

**Fixed:** the label click handler now resolves its paired input by index and bails
out when it is disabled (or missing) — no aria/tabindex/focus/ripple changes, the
current selection stays intact. The `inputs` NodeList is also declared before the
button handlers now (it used to be declared ~30 lines below the closures that read
it). Covered by 2 regression tests.

## ✅ 🟠 Select: keyboard navigation ignores search filtering and current selection — FIXED

`itemArrow`'s `index` was a persistent counter starting at `-1`, so navigation always
restarted from the first option instead of the current selection (set by click,
markup default or `setValue`), and the navigated list was filtered only by
`excludedItems` — items hidden by the search box (`li.hidden`) still participated in
ArrowUp/ArrowDown cycling.

**Fixed:** the position is now derived on every keydown from the `aria-selected` item
within the *visible* list (excluded + search-hidden items are skipped), so arrows
continue from the actual selection and survive clicks/`setValue`/filter changes.
Enter semantics keyed on the real `optionsList.hidden` state: closed → open the list
(never re-commits the old value), open → commit the highlighted option. The
ArrowDown open-check also uses `optionsList.hidden` now — the old
`aria-expanded === "false"` check failed on a never-opened select where the attribute
was unset, leaving the list closed while navigating. Covered by 4 regression tests.

## ✅ 🟠 Playground switch.html: duplicate ids — FIXED

The color-variant rows reused `ch0`–`ch4` and `label-ch0`–`label-ch2` up to seven
times each. Invalid HTML; `<label for>` binds only to the first match and
`Switch.setValue("ch3", …)` toggled more than one switch.

**Fixed:** rows 2–7 renumbered with per-row prefixes (`r2-ch0` … `r7-ch4`,
`r2-label-ch0` …); every id on the page is unique now (verified with `uniq -d`).
Row 1 and the `firstId` demo hook are unchanged.

## ✅ 🟠 Playground select.html: options hidden from assistive tech — FIXED

The wrapper `<li class="UIselect-options__items" aria-hidden="true">` contained every
`role="option"`; `aria-hidden` on an ancestor removes them from the accessibility
tree, contradicting the `role="listbox"` + `aria-activedescendant` pattern.

**Fixed:** the wrapper is `role="presentation"` now (structural, not hidden) in
`playground/components/select.html`, `docs/select/README.md` and the test markup.
Decorative `.divider` items keep `aria-hidden="true"` — that usage is correct.

## ✅ 🟡 Select: closeAll() crashes on a malformed select — FIXED

`closeAll` non-null-asserted `optionsList` for every `.UIselect` in the document on
every outside click (and every `toggle`); a single select without
`.UIselect-options` threw a `TypeError` for the whole page.

**Fixed:** a missing options list is skipped. Covered by a regression test.

## ✅ 🟡 Switch: no Space/Enter keyboard toggle — FIXED

Only ArrowLeft/ArrowRight were handled; the WAI-ARIA switch pattern requires Space (and
usually Enter) to toggle.

**Fixed:** the `keydown` handler now also toggles on Space and Enter (`newState =
!checkbox.checked`), reusing the same change/ripple path as the arrow keys and the
click handler — disabled switches are still ignored. Covered by regression tests
(`toggles on " "/Enter`, `Space is ignored on a disabled switch`).

## ✅ 🟡 ButtonGroup: keyboard does not follow the ARIA radio pattern — FIXED

Space did not select, arrow keys moved focus without selecting, and disabled inputs
were not skipped during navigation. (The `keydown` closure's forward reference to
`inputs` was already resolved — `inputs` is declared at the top of `scan()`.)

**Fixed:** a shared `selectAt(index)` helper now drives the keyboard path — it checks
the input, syncs every button's `aria-checked`/`tabindex`, focuses + ripples the
target and emits the change event. ArrowRight/ArrowDown and ArrowLeft/ArrowUp step to
the next *enabled* option (wrapping, skipping disabled) and select it; Space and Enter
select the focused option. The pointer path is unchanged (a label click still triggers
the paired input's own handler, which owns the value + event — no double fire). Covered
by 4 regression tests.

## ✅ 🟡 Button: `<a>` elements can never navigate — FIXED

The click handler always called `preventDefault()` for `A` tags, yet `setValue()`
writes `href`, implying navigation should work.

**Fixed:** for an anchor, the default is now suppressed only when `href` is a
placeholder (`#` or empty) — a real URL navigates normally. Disabled anchors are still
blocked by the earlier `isDisabled` guard. Covered by 2 regression tests.

## ✅ 🟡 Inconsistent `setValue` API across components — FIXED

`SpinBox.setValue` took `(el, value, { silent, flash })`, but the others diverged:
`Select`/`ButtonGroup` were `(el, value)`, `Button` was `(el, value, label?)`, and
`Switch` took a string input **id** instead of an element.

**Fixed:** every component now shares one signature — `setValue(el, value, options?)`
with `options` = `{ silent?, flash? }` (`silent` suppresses the change event, `flash`
defaults `true`). `Switch` takes the `.UIsw` element like the rest; `Button` moves its
optional `label` into the options object (`{ label }`) and accepts `silent` for parity
even though it emits no event. Playground, tests, README and per-component docs updated.

## ✅ 🟡 Playground buttongroup.html: wrong/missing radiogroup role — FIXED

One group used invalid `role="radio-group"` (correct token: `radiogroup`), the rest
used `role="group"` — while the TS assigns `role="radio"` to the buttons, which
requires a `radiogroup` ancestor.

**Fixed:** all six demo containers (and the example in
`docs/button-group-radio/README.md`) use `role="radiogroup"` with non-empty
`aria-label`s. Also fixed two radio `name` collisions found along the way: the
success and warning groups shared `name="btnradio5"` (selecting in one natively
deselected the other), and `btncheck16` had a typo `name="btnradio16"` isolating it
from its own group.

## 🟡 Playground ComponentManager: init/destroy listeners stack on every re-init

Each `initializeDemo()` call runs `bindEvents()` again, adding another `click`
listener to the same buttons; after N destroy/init cycles one click triggers
`initializeDemo()` N times.

## ✅ 🟡 SCSS: neon palettes desynced — FIXED

`themes/_light-neon.scss` and `themes/_dark-neon.scss` carried identical raw palettes
except the Success hue: `hsl(124, …)` vs `hsl(125, …)` — copy-paste drift.

**Fixed:** `_dark-neon.scss` is a verbatim copy of `_light-neon.scss`'s raw palette
(only the semantic `--c-*` layer is inverted), so light-neon is the source of truth and
the lone `125` in the copy was the fat-finger typo. Aligned dark-neon's Success hue to
`124` (the 1° difference is visually imperceptible; the point was to kill the drift). The
real cure is the palette-map + generator-mixin refactor (see TODO) that makes such drift
structurally impossible.

## ✅ 🟡 SCSS: dead color tokens — FIXED

`--sw-500` (`_switch.scss`) was defined but never used and not overridden by color
modifiers; `--ql-border` (`_question-label.scss`) had its only consumer commented out;
`.UIFlash` (`style.scss`) was referenced by no TS/HTML/docs — every component uses its
own `UIx--flash` class.

**Fixed:** removed all three (the `--sw-500` declaration, the `--ql-border` token plus
its commented-out `border` line, and the entire `.UIFlash` block). The shared
`@keyframes ui-flash` is kept — every component's `*--flash` class animates with it and
supplies its own `--flash-*` values.

## 🟢 Button: missing data-value warning is not gated by debug

`customEvent` always `console.warn`s when `data-value` is absent — noisy for
intentionally value-less buttons.

## 🟢 SpinBox: unsafe casts and dead debug check in scan()

`input` is cast `as HTMLInputElement` without a null check (TypeError on malformed
markup) and the debug branch tests `!btns`, which is never true for a `NodeList`.
`aria-valuetext` hardcodes the English word "items".

## 🟢 SCSS: dead grid block in _button.scss

`.UIb` sets `display: grid` + grid properties, overridden by `display: flex` a few
lines later.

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

