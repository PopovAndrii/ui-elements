interface SelectorMap {
  main: string;
  label: string;
}

interface InitOptions {
  /** Limit scanning to this subtree instead of the whole document. */
  root?: Document | HTMLElement;
  /** Auto re-scan on DOM changes inside the root (debounced MutationObserver). */
  observe?: boolean;
}

/**
 * Toggle switch built on a hidden `<input type="checkbox">`.
 *
 * ⚠️ DOM-driven: this class renders nothing — it scans for `.UIsw` markup you
 * wrote and binds it. The class names are the binding hooks, so TypeScript
 * cannot validate them. Minimum viable body: the hidden checkbox plus
 * `.UIsw-slider`.
 *
 * ```html
 * <div class="UIsw sm primary" role="switch" tabindex="0">
 *   <label class="UIsw-label" for="notify">Notifications</label>
 *   <input type="checkbox" id="notify" name="notify" checked hidden>
 *   <span class="UIsw-slider"></span>
 *   <span class="UIsw-slider__on">on</span>
 *   <span class="UIsw-slider__off">off</span>
 * </div>
 * ```
 *
 * Emits `ui-switch-change` → `{ id, value }` where `value` is the **string**
 * `"true"` / `"false"`. Disable via `disabled` on the inner `<input>`.
 *
 * Full contract: `llms.txt` at the package root.
 */
export class Switch {
  private selectors: SelectorMap;
  private main: NodeListOf<HTMLElement> | null = null;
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
      main: "UIsw",
      label: "UIsw-label",
    };

    this.selectors = { ...defaultSelectors, ...selectors };

    this.scan();

    if (options.observe) this.observe();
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

  public destroy() {
    this.observer?.disconnect();
    this.observer = null;
    if (this.rescanTimer !== null) {
      clearTimeout(this.rescanTimer);
      this.rescanTimer = null;
    }
    this.abortController.abort();
    this.main?.forEach((el) => delete el.dataset.uiswBound);
    this.main = null;
    this.abortController = new AbortController(); // reusable for re-scan
  }

  /** Bind every not-yet-bound `.UIsw`. Safe to call repeatedly (SPA re-render). */
  public scan() {
    this.main = this.root.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );
    const signal = this.abortController.signal;

    this.main.forEach((e) => {
      if (e.dataset.uiswBound) return; // already bound → skip (no double-bind)
      e.dataset.uiswBound = "1";

      const label = e.querySelector<HTMLElement>(`.${this.selectors.label}`)!;
      const checkbox = e.querySelector<HTMLInputElement>("input");

      if (label && label.id) {
        e.setAttribute("aria-labelledby", label.id);
      }

      // Save original disabled state on first init (before any destroy() modifies it)
      if (!e.hasAttribute("data-originally-disabled")) {
        e.setAttribute(
          "data-originally-disabled",
          String(checkbox?.disabled ?? false),
        );
      }
      const originallyDisabled =
        e.getAttribute("data-originally-disabled") === "true";

      // Re-enable after destroy()
      if (checkbox) checkbox.disabled = false;
      e.setAttribute("tabindex", "0");
      e.removeAttribute("aria-disabled");

      if (originallyDisabled) {
        if (checkbox) checkbox.disabled = true;
        e.setAttribute("tabindex", "-1");
        e.setAttribute("aria-disabled", "true");

        e.addEventListener(
          "click",
          (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
          },
          { capture: true, signal },
        );
      }

      if (checkbox) {
        if (checkbox.checked) {
          e.setAttribute("aria-checked", "true");
        } else {
          e.setAttribute("aria-checked", "false");
        }

        /* for label */
        checkbox.addEventListener(
          "change",
          () => {
            e.setAttribute("aria-checked", String(checkbox.checked));
            this.customEvent(checkbox, String(checkbox.checked));
          },
          { signal },
        );

        /* for element */
        e.addEventListener(
          "click",
          (el) => {
            if ((el.target as HTMLElement).tagName === "INPUT") return;

            const isLabelClick = (el.target as HTMLElement).closest("label");

            if (!isLabelClick) checkbox.checked = !checkbox.checked;

            if (!isLabelClick) checkbox.dispatchEvent(new Event("change"));

            const slider = e.querySelector<HTMLElement>(".UIsw-slider");
            if (slider) this.ripple(slider);
          },
          { signal },
        );

        e.addEventListener(
          "keydown",
          (el) => {
            if (checkbox.disabled) return; // respect disabled state

            let newState: boolean | null = null;
            if (el.key === "ArrowRight") newState = true;
            else if (el.key === "ArrowLeft") newState = false;
            // WAI-ARIA switch pattern: Space (and, by convention, Enter) toggles.
            else if (el.key === " " || el.key === "Enter")
              newState = !checkbox.checked;

            if (newState === null) return;
            el.preventDefault();

            // Mirror the click path: only act on a real change, dispatch a
            // native `change` (the shared listener updates aria-checked and
            // fires the custom event) and play the ripple.
            if (checkbox.checked !== newState) {
              checkbox.checked = newState;
              checkbox.dispatchEvent(new Event("change"));

              const slider = e.querySelector<HTMLElement>(".UIsw-slider");
              if (slider) this.ripple(slider);
            }
          },
          { signal },
        );
      }
    });
  }
  /**
   * Sets the state of a switch element.
   *
   * Unified `setValue(el, value, options)` signature shared across components.
   * @param el The `.UIsw` element to update.
   * @param value New checked state (true/false).
   * @param silent When `true`, the `ui-switch-change` event is not emitted.
   * @param flash When `false`, the flash animation is skipped (default `true`).
   */
  public setValue(
    el: HTMLElement,
    value: boolean,
    {
      silent = false,
      flash = true,
    }: { silent?: boolean; flash?: boolean } = {},
  ): void {
    const checkbox = el.querySelector<HTMLInputElement>("input");
    if (!checkbox) {
      if (this.debug) console.warn("UISwitch: input not found");
      return;
    }

    checkbox.checked = value;

    if (this.debug) console.log("SetValue:", checkbox.checked);

    el.setAttribute("aria-checked", String(value));
    if (!silent) this.customEvent(checkbox, String(value));

    const slider = el.querySelector<HTMLElement>(".UIsw-slider");
    if (flash && slider && !el.closest(".ui-no-flash")) {
      el.classList.remove("UIsw--flash");
      void el.offsetWidth;
      el.classList.add("UIsw--flash");
      slider.addEventListener(
        "animationend",
        () => el.classList.remove("UIsw--flash"),
        { once: true },
      );
    }
  }

  private ripple(el: HTMLElement): void {
    if (el.closest(".ui-no-ripple")) return;
    el.classList.remove("ui-ripple");
    void el.offsetWidth;
    el.classList.add("ui-ripple");
    el.addEventListener(
      "animationend",
      () => el.classList.remove("ui-ripple"),
      { once: true },
    );
  }

  private customEvent(e: HTMLInputElement, val: string) {
    const data = {
      detail: { id: e.id, value: val },
      bubbles: true,
    };

    if (this.debug) console.log("CustomEvent:", data.detail);

    e.dispatchEvent(new CustomEvent("ui-switch-change", data));
  }
}
