interface SelectorMap {
  main: string;
  btn: string;
  input: string;
}

interface InitOptions {
  /** Limit scanning to this subtree instead of the whole document. */
  root?: Document | HTMLElement;
  /** Auto re-scan on DOM changes inside the root (debounced MutationObserver). */
  observe?: boolean;
}

/**
 * Native radio inputs styled as a button bar (ARIA radio pattern, arrow-key
 * navigation).
 *
 * ⚠️ DOM-driven: this class renders nothing — it scans for `.UIbg` markup you
 * wrote and binds it. The class names are the binding hooks, so TypeScript
 * cannot validate them. Note the **single** underscore here (`UIbg-input`,
 * `UIbg-btn`) — unlike SpinBox's `UIsp__input`. Each input must be followed by
 * its label, paired via `for` / `id`.
 *
 * ```html
 * <div class="UIbg primary border" id="view" role="radiogroup">
 *   <span class="UIlabel">View mode</span>
 *   <input type="radio" class="UIbg-input" name="view" id="v-list" value="list" checked>
 *   <label class="UIbg-btn" for="v-list">List</label>
 *   <input type="radio" class="UIbg-input" name="view" id="v-grid" value="grid">
 *   <label class="UIbg-btn" for="v-grid">Grid</label>
 * </div>
 * ```
 *
 * Emits `ui-button-group-change` → `{ id, value }` (the checked input's
 * `value`; a `checked` item fires it on init).
 *
 * Full contract: `llms.txt` at the package root.
 */
export class ButtonGroup {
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
      main: "UIbg",
      btn: "UIbg-btn",
      input: "UIbg-input",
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
    this.main?.forEach((el) => delete el.dataset.uibgBound);
    this.main = null;
    this.abortController = new AbortController(); // reusable for re-scan
  }

  /**
   * Selects the option whose input `value` matches.
   *
   * Unified `setValue(el, value, options)` signature shared across components.
   * @param el The `.UIbg` group element.
   * @param value Value of the option to select.
   * @param silent When `true`, the `ui-button-group-change` event is not emitted.
   * @param flash When `false`, the flash animation is skipped (default `true`).
   */
  public setValue(
    el: HTMLElement,
    value: string,
    {
      silent = false,
      flash = true,
    }: { silent?: boolean; flash?: boolean } = {},
  ): void {
    const inputs = el.querySelectorAll<HTMLInputElement>(
      `.${this.selectors.input}`,
    );
    const btns = el.querySelectorAll<HTMLButtonElement>(
      `.${this.selectors.btn}`,
    );

    const targetIndex = Array.from(inputs).findIndex(
      (inp) => inp.value === value && !inp.disabled,
    );

    if (targetIndex === -1) {
      if (this.debug)
        console.warn(`UIButtonGroup: value "${value}" not found or disabled`);
      return;
    }

    inputs.forEach((inp, i) => {
      inp.checked = i === targetIndex;
      if (i === targetIndex) inp.setAttribute("checked", "");
      else inp.removeAttribute("checked");
    });

    btns.forEach((btn, i) => {
      btn.setAttribute("aria-checked", String(i === targetIndex));
      btn.setAttribute("tabindex", i === targetIndex ? "0" : "-1");
    });

    if (!silent) this.customEvent(inputs[targetIndex]);

    const targetBtn = btns[targetIndex];
    if (flash && targetBtn && !el.closest(".ui-no-flash")) {
      targetBtn.classList.remove("UIbg--flash");
      void targetBtn.offsetWidth;
      targetBtn.classList.add("UIbg--flash");
      targetBtn.addEventListener(
        "animationend",
        () => targetBtn.classList.remove("UIbg--flash"),
        { once: true },
      );
    }
  }

  /** Bind every not-yet-bound `.UIbg`. Safe to call repeatedly (SPA re-render). */
  public scan() {
    this.main = this.root.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );
    const signal = this.abortController.signal;

    this.main.forEach((group) => {
      if (group.dataset.uibgBound) return; // already bound → skip (no double-bind)
      group.dataset.uibgBound = "1";

      const inputs = group.querySelectorAll<HTMLInputElement>(
        `.${this.selectors.input}`,
      );

      // Save original disabled state on first init, restore on re-init
      inputs.forEach((input) => {
        if (!input.hasAttribute("data-originally-disabled")) {
          input.setAttribute(
            "data-originally-disabled",
            String(input.disabled),
          );
        }
        input.disabled =
          input.getAttribute("data-originally-disabled") === "true";
      });
      group.removeAttribute("aria-disabled");

      const checkedInput = group.querySelector<HTMLInputElement>(
        `.${this.selectors.input}:checked`,
      );

      // Event for default checked
      if (checkedInput) {
        this.customEvent(checkedInput);
      }

      // labels
      const btns = group.querySelectorAll<HTMLButtonElement>(
        `.${this.selectors.btn}`,
      );

      // Keyboard selection (ARIA radio pattern): check the input, sync every
      // button's aria-checked/tabindex, focus + ripple the target and emit.
      // The pointer path doesn't use this — a label click natively triggers
      // the paired input's own click handler, which owns the value + event.
      const selectAt = (index: number): void => {
        const input = inputs[index];
        const btn = btns[index];
        if (!input || input.disabled || !btn) return;

        inputs.forEach((inp) => {
          inp.checked = false;
          inp.removeAttribute("checked");
        });
        input.checked = true;
        input.setAttribute("checked", "");

        btns.forEach((b) => {
          b.setAttribute("aria-checked", "false");
          b.setAttribute("tabindex", "-1");
        });
        btn.setAttribute("aria-checked", "true");
        btn.setAttribute("tabindex", "0");
        btn.focus();
        this.ripple(btn);

        this.customEvent(input);
      };

      btns.forEach((btn, btnIndex) => {
        btn.addEventListener(
          "click",
          () => {
            // A disabled option's input never fires its own click, so marking
            // the label checked here would desync aria/visual state from the
            // real value — bail out instead.
            const input = inputs[btnIndex];
            if (!input || input.disabled) return;

            btns.forEach((b) => {
              b.setAttribute("aria-checked", "false");
              b.setAttribute("tabindex", "-1");
            });
            btn.setAttribute("aria-checked", "true");
            btn.setAttribute("tabindex", "0");
            btn.focus();
            this.ripple(btn);
          },
          { signal },
        );

        btn.addEventListener(
          "keydown",
          (e) => {
            const current = Array.from(btns).indexOf(btn);

            // Space / Enter select the currently focused option.
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              selectAt(current);
              return;
            }

            let dir = 0;
            if (e.key === "ArrowRight" || e.key === "ArrowDown") dir = 1;
            else if (e.key === "ArrowLeft" || e.key === "ArrowUp") dir = -1;
            else return;

            e.preventDefault();

            // Step to the next *enabled* option in the given direction,
            // wrapping around and skipping disabled inputs.
            let index = current;
            for (let i = 0; i < btns.length; i++) {
              index += dir;
              if (index < 0) index = btns.length - 1;
              if (index >= btns.length) index = 0;
              if (inputs[index] && !inputs[index].disabled) break;
            }
            if (index === current) return; // no other enabled option

            // ARIA radio pattern: moving focus also selects.
            selectAt(index);
          },
          { signal },
        );
      });

      // init
      inputs.forEach((input, index) => {
        if (this.debug) {
          if (!input.id) console.error(`Input #${index} in group has no ID!`);

          if (!input.value || input.value === "on") {
            console.warn(
              `Input #${input.id} does not have a value specified (currently "${input.value}")`,
            );
          }
        }

        const label = btns[index];
        if (!label) return;

        // input no focus
        input.tabIndex = -1;

        label.setAttribute("role", "radio");
        label.setAttribute("aria-checked", String(input.checked));
        label.setAttribute("tabindex", input.checked ? "0" : "-1");

        if (input.disabled) {
          label.setAttribute("aria-disabled", "true");
        } else {
          label.removeAttribute("aria-disabled");
        }

        input.addEventListener(
          "click",
          () => {
            inputs.forEach((input) => {
              input.checked = false;
              input.removeAttribute("checked");
            });

            inputs[index].checked = true;
            inputs[index].setAttribute("checked", "");

            this.customEvent(input);
          },
          { signal },
        );
      });

      const activeInput =
        Array.from(inputs).find((i) => i.checked && !i.disabled) ||
        Array.from(inputs).find((i) => !i.disabled);

      if (activeInput) {
        const label = group.querySelector<HTMLLabelElement>(
          `label[for="${activeInput.id}"]`,
        );
        if (label) label.setAttribute("tabindex", "0");
      }
    });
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

  private customEvent(e: HTMLInputElement) {
    const data = {
      detail: { id: e.id, value: e.value },
      bubbles: true,
    };

    if (this.debug) console.log("CustomEvent:", data.detail);

    e.dispatchEvent(new CustomEvent("ui-button-group-change", data));
  }
}
