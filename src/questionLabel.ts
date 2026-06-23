/**
 * Auto-flip `.UIql` tooltips that would overflow the viewport.
 *
 * You call this **once**, not per element. A single pair of delegated listeners
 * is attached to `root` (the whole document by default), so every `.UIql` —
 * including ones added to the DOM later — is handled without any per-element
 * wiring. Just before a tooltip opens (pointer over / keyboard focus) its
 * bubble is measured and, if it would run past the left/right viewport edge,
 * the `.UIql--right` / `.UIql--left` alignment modifier is toggled so it opens
 * inward instead. The same check runs vertically: if there isn't room above,
 * `.UIql--down` flips the bubble below the icon.
 *
 * The CSS modifiers still work on their own; this just sets them automatically.
 *
 * Click-to-open: add the `UIql--click` class on an icon to suppress its hover
 * trigger so its bubble opens only on click (clicking focuses the icon, which
 * opens it; clicking away closes it). No JS option needed — it's pure CSS.
 *
 * @param root  Subtree to watch. Defaults to `document`.
 * @returns A teardown function that removes the listeners.
 *
 * @example
 * import { initQuestionTooltips } from "@popovandrii/ui-elements";
 * const teardown = initQuestionTooltips();      // whole page
 * // initQuestionTooltips(myDialog);            // or scope to a container
 * // teardown();                                // when you tear the UI down
 */
export function initQuestionTooltips(
  root: Document | HTMLElement = document,
): () => void {
  const ac = new AbortController();
  const PAD = 8; // keep this gap from the viewport edge

  // The design width cap (matches the SCSS `15rem`), resolved to px.
  const designMax = () =>
    15 *
    (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);

  const place = (icon: HTMLElement) => {
    const tip = icon.querySelector<HTMLElement>(".UIql__text");
    if (!tip) return;

    // Work from geometry only — never from the bubble's live (transformed)
    // position, which would feed back mid-animation and flip-flop between
    // hovers. From the icon center we know the room on each side; pick the side
    // that fits and cap the width to *that* room so a flipped bubble can never
    // overflow and re-adapts on resize.
    const iconR = icon.getBoundingClientRect();
    const center = iconR.left + iconR.width / 2;
    const vw = document.documentElement.clientWidth; // excludes the scrollbar
    const vh = document.documentElement.clientHeight;
    const max = designMax();
    const spaceLeft = center - PAD;
    const spaceRight = vw - center - PAD;

    icon.classList.remove("UIql--left", "UIql--right");

    if (center - max / 2 >= PAD && center + max / 2 <= vw - PAD) {
      // A centered bubble fits — hand width back to the CSS default.
      tip.style.maxWidth = "";
    } else if (spaceRight >= spaceLeft) {
      icon.classList.add("UIql--right");
      tip.style.maxWidth = `${Math.min(max, spaceRight)}px`;
    } else {
      icon.classList.add("UIql--left");
      tip.style.maxWidth = `${Math.min(max, spaceLeft)}px`;
    }

    // Vertical flip. The bubble defaults to opening above the icon; measure its
    // height (laid out even while hidden) plus the 0.5em gap and, if that does
    // not clear the room above, drop it below when there's more room there. Done
    // after the width above is settled, since width can change the height.
    icon.classList.remove("UIql--down");
    const gap = 0.5 * (parseFloat(getComputedStyle(tip).fontSize) || 16);
    const needed = tip.offsetHeight + gap;
    const spaceAbove = iconR.top - PAD;
    const spaceBelow = vh - iconR.bottom - PAD;
    if (needed > spaceAbove && spaceBelow > spaceAbove) {
      icon.classList.add("UIql--down");
    }
  };

  // pointerover / focusin bubble, so one listener on the root covers them all.
  const onActivate = (e: Event) => {
    const target = e.target as HTMLElement | null;
    const icon = target?.closest?.<HTMLElement>(".UIql");
    if (!icon) return;
    // The hint may contain author HTML, including links. Open those in a new
    // tab (and harden the rel) so following one never unloads the host page.
    // Idempotent and cheap; respects an author's explicit `target`.
    icon
      .querySelectorAll<HTMLAnchorElement>(".UIql__text a[href]")
      .forEach((a) => {
        if (!a.target) a.target = "_blank";
        if (a.target === "_blank" && !a.rel) a.rel = "noopener noreferrer";
      });
    place(icon);
  };

  // The `?` has no click action of its own (the tooltip opens on hover/focus —
  // or, with `UIql--click`, on the focus a click gives it), so a click on a
  // non-interactive `.UIql` should do nothing else. Two things otherwise react
  // to it: a native `<label>` ancestor activates its control (preventDefault
  // cancels that), and a component like Switch toggles from its own click
  // listener on the surrounding container (a JS assignment preventDefault can't
  // undo). To stop both we listen in the *capture* phase on `root` — which runs
  // top-down, before any inner container handler — and swallow the event there.
  const onClick = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (!target?.closest?.(".UIql")) return;
    // A click on the hint's own content (e.g. a link) should work normally —
    // only keep it from bubbling out to a surrounding control. Don't
    // preventDefault here, or the link wouldn't navigate.
    if (target.closest(".UIql__text")) {
      e.stopPropagation();
      return;
    }
    e.preventDefault(); // cancel a native <label> toggle
    e.stopPropagation(); // keep it from reaching inner click handlers (Switch)
  };

  // Re-place whatever is currently open when the viewport changes, so an open
  // (clicked / focused) tooltip stays adaptive without needing a re-hover.
  const reflow = () => {
    root
      .querySelectorAll<HTMLElement>(".UIql:hover, .UIql:focus")
      .forEach(place);
  };

  root.addEventListener("pointerover", onActivate, { signal: ac.signal });
  root.addEventListener("focusin", onActivate, { signal: ac.signal });
  root.addEventListener("click", onClick, { capture: true, signal: ac.signal });
  window.addEventListener("resize", reflow, { signal: ac.signal });

  return () => ac.abort();
}
