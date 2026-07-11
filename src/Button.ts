interface SelectorMap {
  main: string;
}

interface InitOptions {
  /** Limit scanning to this subtree instead of the whole document. */
  root?: Document | HTMLElement;
  /** Auto re-scan on DOM changes inside the root (debounced MutationObserver). */
  observe?: boolean;
}

/**
 * Styled button with event dispatch. Works on `<button>` and `<a>`.
 *
 * ⚠️ DOM-driven: this class renders nothing — it scans for `.UIb` markup you
 * wrote and binds it. The class names are the binding hooks, so TypeScript
 * cannot validate them. The value comes from `data-value`.
 *
 * ```html
 * <button class="UIb primary collapse" id="save" data-value="save" type="button">
 *   <span class="UIb__icon">💾</span><span class="UIb__label">Save changes</span>
 * </button>
 * ```
 *
 * The `.UIb__label` slot is optional but **required if the button has icons** —
 * without it, `setValue(el, v, { label })` replaces the button's whole content
 * and wipes them. Emits `ui-button-change` → `{ id, value }`.
 *
 * Full contract (every modifier, the narrow-screen collapse ladder, `<a>`
 * behavior): `llms.txt` at the package root.
 */
export class Button {
  private selectors: SelectorMap;
  private buttons: NodeListOf<HTMLElement> | null = null;
  private abortController: AbortController = new AbortController();
  private debug: boolean;
  private root: Document | HTMLElement;
  private observer: MutationObserver | null = null;
  private rescanTimer: number | null = null;

  constructor(
    selectors: Partial<SelectorMap> = {},
    debug = false,
    options: InitOptions = {},
  ) {
    this.debug = debug;
    this.root = options.root ?? document;

    const defaultSelectors: SelectorMap = {
      main: "UIb",
    };

    this.selectors = { ...defaultSelectors, ...selectors };

    this.scan();

    if (options.observe) this.observe();
  }

  /** The element carrying the button's text, when the markup uses the label slot. */
  private labelEl(el: HTMLElement): HTMLElement | null {
    return el.querySelector<HTMLElement>(".UIb__label");
  }

  /**
   * Mirror the label slot's text into `aria-label`.
   *
   * A label hidden by `.collapse` or `.ui-mobile-hide` is `display: none`, which
   * drops it out of the accessibility tree and leaves the button with no
   * accessible name at exactly the width where it has no visible text either.
   * Deriving the name from the label keeps it regardless — the author cannot
   * forget it.
   *
   * An author-supplied `aria-label` always wins. The `data-uib-auto-label`
   * marker records that this value is ours, so `setValue()` can keep it in sync
   * later without ever clobbering a hand-written one.
   */
  private syncAriaLabel(el: HTMLElement): void {
    const label = this.labelEl(el);
    if (!label) return;

    const owned = el.dataset.uibAutoLabel === "1";
    if (el.hasAttribute("aria-label") && !owned) return;

    const text = label.textContent?.trim();
    if (!text) return;

    el.setAttribute("aria-label", text);
    el.dataset.uibAutoLabel = "1";
  }

  /** Watch the root for added/removed nodes and re-scan (debounced). */
  private observe(): void {
    const target = this.root === document ? document.body : this.root;
    this.observer = new MutationObserver(() => {
      if (this.rescanTimer !== null) return;
      this.rescanTimer = window.setTimeout(() => {
        this.rescanTimer = null;
        this.scan();
      }, 50);
    });
    this.observer.observe(target as Node, { childList: true, subtree: true });
  }

  /**
   * Sets the button's value (and, for an anchor, its `href`).
   *
   * Unified `setValue(el, value, options)` signature shared across components.
   * Button emits no change event, so `silent` is accepted for signature
   * parity but has no effect here.
   * @param el The `.UIb` element to update.
   * @param value New `data-value` (and `href` when `el` is an `<a>`).
   * @param flash When `false`, the flash animation is skipped (default `true`).
   * @param label Optional new text content for the button. Written into the
   * `.UIb__label` slot when the markup has one — so icons around it survive.
   * Without that slot it replaces the button's entire content, which is the
   * long-standing behavior and is only safe on a text-only button.
   */
  public setValue(
    el: HTMLElement,
    value: string,
    {
      flash = true,
      label,
    }: { silent?: boolean; flash?: boolean; label?: string } = {},
  ): void {
    el.dataset.value = value;
    if (el.tagName === "A") (el as HTMLAnchorElement).href = value;

    if (label !== undefined) {
      const slot = this.labelEl(el);
      if (slot) slot.textContent = label;
      else el.textContent = label;
      this.syncAriaLabel(el);
    }

    if (!flash || el.closest(".ui-no-flash")) return;
    el.classList.remove("UIb--flash");
    void el.offsetWidth;
    el.classList.add("UIb--flash");
    el.addEventListener(
      "animationend",
      () => el.classList.remove("UIb--flash"),
      { once: true },
    );
  }

  public destroy() {
    this.observer?.disconnect();
    this.observer = null;
    if (this.rescanTimer !== null) {
      clearTimeout(this.rescanTimer);
      this.rescanTimer = null;
    }
    this.abortController.abort();
    this.buttons?.forEach((el) => delete el.dataset.uibBound);
    this.buttons = null;
    this.abortController = new AbortController(); // reusable for re-scan
  }

  private disableEl(el: HTMLElement): void {
    if (el.tagName === "BUTTON") {
      (el as HTMLButtonElement).disabled = true;
    } else {
      el.setAttribute("aria-disabled", "true");
      el.setAttribute("tabindex", "-1");
    }
  }

  private enableEl(el: HTMLElement): void {
    if (el.tagName === "BUTTON") {
      (el as HTMLButtonElement).disabled = false;
    } else {
      el.removeAttribute("aria-disabled");
      el.setAttribute("tabindex", "0");
    }
  }

  private isDisabled(el: HTMLElement): boolean {
    if (el.tagName === "BUTTON") return (el as HTMLButtonElement).disabled;
    return el.getAttribute("aria-disabled") === "true";
  }

  public setDisabled(el: HTMLElement, disabled: boolean): void {
    el.setAttribute("data-originally-disabled", String(disabled));
    if (disabled) {
      this.disableEl(el);
    } else {
      this.enableEl(el);
    }
  }

  /** Bind every not-yet-bound `.UIb`. Safe to call repeatedly (SPA re-render). */
  public scan() {
    this.buttons = this.root.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );
    const signal = this.abortController.signal;

    this.buttons.forEach((btn) => {
      // Ahead of the bind check: the label text may have changed under us (SPA
      // re-render) on a button that is already bound, and its accessible name
      // has to follow.
      this.syncAriaLabel(btn);

      if (btn.dataset.uibBound) return; // already bound → skip (no double-bind)
      btn.dataset.uibBound = "1";

      if (!btn.hasAttribute("data-originally-disabled")) {
        btn.setAttribute(
          "data-originally-disabled",
          String(this.isDisabled(btn)),
        );
      }

      const originallyDisabled =
        btn.getAttribute("data-originally-disabled") === "true";

      if (originallyDisabled) {
        this.disableEl(btn);
      } else {
        this.enableEl(btn);
      }

      btn.addEventListener(
        "click",
        (ev) => {
          if (this.isDisabled(btn)) {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            return;
          }
          // For an anchor, let the browser navigate when there is a real
          // destination. Only suppress the default for a placeholder href
          // (`#` or empty) so it behaves as an in-page button instead of
          // jumping to the top — `setValue()` writes a real href to enable
          // navigation.
          if (btn.tagName === "A") {
            const href = (btn as HTMLAnchorElement).getAttribute("href");
            if (!href || href === "#") ev.preventDefault();
          }
          this.ripple(btn);
          this.customEvent(btn, String(btn.dataset.value));
        },
        { signal },
      );
    });
  }

  private ripple(el: HTMLElement): void {
    if (el.closest(".ui-no-ripple")) return;
    el.classList.remove("UIb--ripple");
    void el.offsetWidth;
    el.classList.add("UIb--ripple");
    el.addEventListener(
      "animationend",
      () => el.classList.remove("UIb--ripple"),
      { once: true },
    );
  }

  private customEvent(e: HTMLElement, val: string) {
    if (!val || val === "undefined" || val.trim() === "") {
      if (this.debug) console.warn(`Button data-value="" Not set!`);
      return;
    }

    const data = {
      detail: { id: e.id, value: val },
      bubbles: true,
    };

    if (this.debug) console.info("Button CustomEvent:", data.detail);

    e.dispatchEvent(new CustomEvent("ui-button-change", data));
  }
}
