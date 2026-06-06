# TODO

Planned features and improvements. Add new items here as they come up.

## Planned

- **Default theme (zero-config single theme).** Currently colors only apply inside an
  element with a matching `data-theme="..."` attribute; `style.css` carries no defaults, so
  even using one theme requires setting `data-theme`. Make `light` the implicit default by
  scoping it to `:root` as well — e.g. `:root, [data-theme="light"] { ... }` in
  `src/scss/themes/_light.scss`. Then `style.css` + `theme-light.css` would render correctly
  with no `data-theme` set, while switching to other themes via `data-theme` still works.

- **Idempotent re-scan + non-disabling teardown (fixes double-binding).** Each manager
  (`Button`/`Select`/`SpinBox`/`Switch`) scans the *whole document* in its constructor and
  binds a listener to every match. There is no guard against re-binding (only
  `Select.itemArrowInitialized` `WeakSet` exists, for arrows). So when two managers of the
  same type live on one page (SPA: a parent view + a child component each `new Button()`),
  every control gets its listener **twice** → `ui-*-change` fires twice → double save / start
  then immediate stop / double fetch. Consumers currently work around this by holding a single
  instance per type and aborting the private `abortController` before re-scanning — a hack that
  exists only because the lib offers no clean re-scan.

  Three root defects to fix:

  1. `abortController` is **re-created inside `#event()`/`event()`** → a second bind pass kills
     the first pass's listeners instead of adding to new elements.
  2. **No per-element "already bound" marker** (generalize the `Select` `WeakSet` idea).
  3. **`destroy()` mixes two roles**: unsubscribe listeners *and* disable every element.

  ### Tier 1 — required (kills double-binding at the root) — ✅ DONE

  Applied to all four classes — `#event()`/`event()` is now public `scan()`; the
  `AbortController` is created once (constructor) and recreated only in `destroy()`; each
  element carries a per-type `dataset` marker (`uibBound` / `uiselBound` / `uispBound` /
  `uiswBound`) so re-scans skip already-bound elements; `destroy()` aborts listeners + clears
  markers (no longer disables). See **Done** below.

  **1.1 Create the controller once — in the constructor, not in the bind method.**
  Remove `this.abortController = new AbortController()` from `#event()`/`event()`; keep the
  field initializer (it already is `= new AbortController()`).

  **1.2 Make the bind method public + idempotent.** Rename `#event()`/`event()` → public
  `scan()`. Re-query the DOM and skip elements already bound by this lib via a per-type
  `dataset` marker (`uibBound` / `uiselBound` / `uispBound` / `uiswBound`). Capture
  `data-originally-disabled` from the **live** state *before* changing anything — never disable
  before capture, or a freshly rendered button records `data-originally-disabled="true"` and
  stays stuck.

  Concrete `Button.ts`:

  ```ts
  // constructor: replace `this.#event()` with `this.scan()`
  // (this.buttons query can move into scan() too)

  /** Bind every not-yet-bound `.UIb`. Safe to call repeatedly (SPA re-render). */
  public scan() {
    this.buttons = document.querySelectorAll<HTMLElement>(`.${this.selectors.main}`);
    const signal = this.abortController.signal;

    this.buttons.forEach((btn) => {
      if (btn.dataset.uibBound) return;          // already bound → skip (no double-bind)
      btn.dataset.uibBound = "1";

      if (!btn.hasAttribute("data-originally-disabled")) {
        btn.setAttribute("data-originally-disabled", String(this.isDisabled(btn)));
      }
      const originallyDisabled =
        btn.getAttribute("data-originally-disabled") === "true";
      if (originallyDisabled) this.disableEl(btn);
      else this.enableEl(btn);

      btn.addEventListener("click", (ev) => {
        if (this.isDisabled(btn)) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          return;
        }
        if (btn.tagName === "A") ev.preventDefault();
        this.ripple(btn);
        this.customEvent(btn, String(btn.dataset.value));
      }, { signal });
    });
  }
  ```

  **1.3 `destroy()` = teardown only, no disabling.** Abort all listeners, clear the markers,
  recreate the controller so the same instance can `scan()` again:

  ```ts
  public destroy() {
    this.abortController.abort();
    this.buttons?.forEach((el) => delete el.dataset.uibBound);  // marker key per type
    this.buttons = null;
    this.abortController = new AbortController();                // reusable
  }
  ```

  > ⚠️ Behavior change: `destroy()` no longer disables elements. If "disable all" is a real
  > use case, expose a separate `disableAll()`.

  **1.4 Select only:** keep `initGlobalListener()` in the constructor (once) — do **not** call
  it from `scan()`, or each re-scan adds another `document` click listener. It already uses
  `this.abortController.signal`, so 1.1/1.3 keep it correct.

  After Tier 1: two `new Button()` on a page bind each control once (marker); SPA re-init is
  `manager.scan()` (additive, no disable, no resetting existing listeners). The consumer's
  private-`abortController` hack goes away.

  ### Tier 2 — nice: scope by root — ✅ DONE
  `new Button(selectors, dbug, { root })` → `scan()` queries `(root ?? document)`. Per-component
  isolation; the Tier 1 marker becomes a safety net rather than a necessity.

  ### Tier 3 — optional: auto re-scan — ✅ DONE
  `MutationObserver` on the root (debounced) → `scan()` on added nodes. Consumers drop all
  manual `scan()` calls. (Markers are not cleared on removal — listeners are GC'd with the
  detached element, and a detach+reattach keeps its listeners, so no rebind is needed.)

  ### Tier 4 — optional: singleton factory — ✅ DONE
  Export `getButtonManager()` etc. with a lazy per-type singleton inside the lib. Consumers
  drop their own single-instance wrapper entirely.

  **Minimum to fully close the bug:** Tier 1 items **1.2 (marker) + 1.3 (destroy without
  disable)**. The rest is ergonomics. See **Done** below — all tiers implemented.

## Ideas / backlog

- _(empty)_

## Done

- **Idempotent re-scan + non-disabling teardown — Tier 1.** `Button`/`Select`/`SpinBox`/`Switch`
  now expose a public, idempotent `scan()` (re-queries the DOM, skips elements already bound via
  a per-type `dataset` marker), create their `AbortController` once and recreate it only in
  `destroy()`, and `destroy()` now only tears down listeners + clears markers — it no longer
  disables elements. `Select.initGlobalListener()` stays in the constructor (not in `scan()`).
  - ⚠️ **Behavior change:** `destroy()` no longer disables controls. SPA re-init is now
    `manager.scan()` (additive). If "disable all" is needed, a separate `disableAll()` should be
    added (not yet implemented).
- **Idempotent re-scan + non-disabling teardown — Tiers 2–4 (ergonomics).** Built on Tier 1:
  - **Tier 2 (root scoping):** constructors take a third arg `options.root`
    (`new Button({}, false, { root })`); `scan()` queries `(root ?? document)`, giving real
    per-component isolation.
  - **Tier 3 (auto re-scan):** `options.observe` attaches a debounced `MutationObserver` on the
    root that re-scans on DOM changes; `destroy()` disconnects it and clears the pending timer.
  - **Tier 4 (singleton factory):** `index.ts` exports `getButtonManager()` / `getSelectManager()`
    / `getSpinBoxManager()` / `getSwitchManager()` (lazy per-type singletons) plus
    `resetManagers()` to drop the cached instances. First call configures; later calls reuse.
