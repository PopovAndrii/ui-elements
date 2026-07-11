interface SelectorMap {
  main: string;
  btn: string;
  input: string;
  disabledBtn: string;
}

interface InitOptions {
  /** Limit scanning to this subtree instead of the whole document. */
  root?: Document | HTMLElement;
  /** Auto re-scan on DOM changes inside the root (debounced MutationObserver). */
  observe?: boolean;
}

/**
 * Numeric input with − / + buttons (hold to repeat, Shift for 3× speed).
 *
 * ⚠️ DOM-driven: this class renders nothing — it scans for `.UIsp` markup you
 * wrote and binds it. The class names are the binding hooks, so TypeScript
 * cannot validate them: a wrong class, a missing input or fewer than two
 * buttons binds nothing, silently. **Child order is load-bearing** — the first
 * `.UIsp__btn` is decrement, the second is increment.
 *
 * ```html
 * <div class="UIsp primary" data-min="0" data-max="100" data-decimals="2"
 *      role="spinbutton" tabindex="0" aria-label="Quantity">
 *   <button class="UIsp__btn" type="button" aria-label="Decrease">−</button>
 *   <input class="UIsp__input" id="qty" type="text" value="0" inputmode="decimal">
 *   <button class="UIsp__btn" type="button" aria-label="Increase">+</button>
 * </div>
 * ```
 *
 * Attributes: `data-min` `data-max` `data-decimals` `data-negative`
 * `data-disabled` `data-unit`. Emits `ui-spinbox-change` → `{ id, value }`.
 *
 * Full contract (every attribute, modifier and event): `llms.txt` at the
 * package root.
 */
export class SpinBox {
  private selectors: SelectorMap;
  private spinBoxes: NodeListOf<HTMLElement> | null = null;
  private abortController: AbortController = new AbortController();
  private debug: boolean;
  private root: Document | HTMLElement;
  private observer: MutationObserver | null = null;
  private rescanTimer: number | null = null;
  /**
   * Per-element value applier registered during {@link scan}. Clamps to
   * min/max, formats, syncs the +/- buttons and aria, and (unless silent)
   * emits `ui-spinbox-change`. Reused by {@link setValue} and {@link refresh}
   * so they share the exact same logic as the input `change` handler.
   */
  private valueControls = new WeakMap<
    HTMLElement,
    (raw: string | number, silent: boolean) => void
  >();

  constructor(
    selectors: Partial<SelectorMap> = {},
    debug = false,
    options: InitOptions = {},
  ) {
    this.debug = debug;
    this.root = options.root ?? document;

    const defaultSelectors: SelectorMap = {
      main: "UIsp",
      btn: "UIsp__btn",
      input: "UIsp__input",
      disabledBtn: "disabled",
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

  private state = (
    inputNumber: number,
    down: HTMLButtonElement,
    up: HTMLButtonElement,
    min: number = 0,
    max: number = 0,
  ) => {
    if (inputNumber == min || inputNumber < min) {
      down.classList.add(this.selectors.disabledBtn);
      down.disabled = true;
    } else {
      down.classList.remove(this.selectors.disabledBtn);
      down.disabled = false;
    }

    if (max !== 0) {
      if (inputNumber == max || inputNumber > max) {
        up.classList.add(this.selectors.disabledBtn);
        up.disabled = true;
      } else {
        up.classList.remove(this.selectors.disabledBtn);
        up.disabled = false;
      }
    }
  };

  public destroy() {
    this.observer?.disconnect();
    this.observer = null;
    if (this.rescanTimer !== null) {
      clearTimeout(this.rescanTimer);
      this.rescanTimer = null;
    }
    this.abortController.abort();
    this.spinBoxes?.forEach((el) => {
      delete el.dataset.uispBound;
      this.valueControls.delete(el);
    });
    this.spinBoxes = null;
    this.abortController = new AbortController(); // reusable for re-scan
  }

  private disableEl(el: HTMLElement): void {
    const input = el.querySelector<HTMLInputElement>(
      `.${this.selectors.input}`,
    );
    const btns = el.querySelectorAll<HTMLButtonElement>(
      `.${this.selectors.btn}`,
    );

    if (input) input.disabled = true;
    btns.forEach((btn) => {
      btn.classList.add(this.selectors.disabledBtn);
      btn.disabled = true;
    });
    el.setAttribute("tabindex", "-1");
    el.setAttribute("aria-disabled", "true");
  }

  /**
   * Programmatically set a spin box value.
   *
   * The value is always clamped to min/max and the +/- buttons are kept in
   * sync. Two independent flags control the side-effects:
   *
   * - `silent` (default `false`) — when `true`, the `ui-spinbox-change` event
   *   is not emitted. Use it to fill a form from data without triggering
   *   consumer side-effects on every field.
   * - `flash` (default `true`) — when `false`, the flash animation is skipped.
   *   Use it to suppress the glow by design, independently of the event.
   *
   * For a quiet bulk fill, combine both: `{ silent: true, flash: false }`.
   */
  public setValue(
    el: HTMLElement,
    value: string | number,
    {
      silent = false,
      flash = true,
    }: { silent?: boolean; flash?: boolean } = {},
  ): void {
    const input = el.querySelector<HTMLInputElement>(
      `.${this.selectors.input}`,
    );
    if (!input) {
      if (this.debug) console.warn("UISpinBox: input not found");
      return;
    }

    if (silent) {
      const apply = this.valueControls.get(el);
      // Bound element: clamp + sync buttons without emitting. Unbound element
      // (disabled / not scanned): just write the raw value.
      if (apply) apply(value, true);
      else input.value = String(value);
    } else {
      input.value = String(value);
      input.dispatchEvent(new Event("change"));
    }

    if (flash) this.playFlash(el, input);
  }

  /** Brief `box-shadow` glow on the element (unless an ancestor opts out). */
  private playFlash(el: HTMLElement, input: HTMLInputElement): void {
    if (el.closest(".ui-no-flash")) return;
    el.classList.remove("UIsp--flash");
    void el.offsetWidth;
    el.classList.add("UIsp--flash");
    input.addEventListener(
      "animationend",
      () => el.classList.remove("UIsp--flash"),
      { once: true },
    );
  }

  /**
   * Re-sync the +/- buttons (and aria) to the current input value without
   * changing the value's meaning or emitting any event. Handy after the value
   * was assigned directly to the input, bypassing {@link setValue}.
   */
  public refresh(el: HTMLElement): void {
    const apply = this.valueControls.get(el);
    if (!apply) {
      if (this.debug) console.warn("UISpinBox: element not bound");
      return;
    }
    const input = el.querySelector<HTMLInputElement>(
      `.${this.selectors.input}`,
    );
    if (!input) {
      if (this.debug) console.warn("UISpinBox: input not found");
      return;
    }
    apply(input.value, true);
  }

  getValidDataNumber = (el: HTMLElement, attr: string): number => {
    const raw = el.getAttribute(`data-${attr}`);

    if (raw === null || raw.trim() === "" || isNaN(Number(raw))) {
      return 0;
    }

    return Number(raw);
  };

  /** Bind every not-yet-bound `.UIsp`. Safe to call repeatedly (SPA re-render). */
  public scan() {
    this.spinBoxes = this.root.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );
    const signal = this.abortController.signal;

    this.spinBoxes.forEach((e) => {
      if (e.dataset.uispBound) return; // already bound → skip (no double-bind)
      e.dataset.uispBound = "1";

      let result: string;

      const btns = e.querySelectorAll<HTMLButtonElement>(
        `.${this.selectors.btn}`,
      );

      const input = e.querySelector<HTMLInputElement>(
        `.${this.selectors.input}`,
      );

      const btnDown = btns[0];
      const btnUp = btns[1];

      // Malformed markup: bail out instead of dereferencing a missing input or
      // the +/- buttons (which would throw a TypeError below).
      if (!input || !btnDown || !btnUp) {
        if (this.debug) {
          if (btns.length < 2) {
            console.log(
              `Buttons (${this.selectors.btn}) not found in container`,
            );
          }
          if (!input) {
            console.log(
              `Input (${this.selectors.input}) not found in container`,
            );
          }
        }
        return;
      }

      // Re-enable after destroy()
      input.disabled = false;
      [btnDown, btnUp].forEach((btn) => {
        btn.classList.remove(this.selectors.disabledBtn);
        btn.disabled = false;
      });
      e.setAttribute("tabindex", "0");
      e.removeAttribute("aria-disabled");

      // `data-decimals` (preferred) / `data-step` (legacy alias): the number of
      // decimal places to display — NOT the increment. Used via `toFixed(step)`
      // and `Math.pow(10, step)`. Clamp to `toFixed`'s valid range [0, 100]
      // (integer) so large values don't throw RangeError.
      const rawDecimals = e.hasAttribute("data-decimals")
        ? this.getValidDataNumber(e, "decimals")
        : this.getValidDataNumber(e, "step");
      const step = Math.min(Math.max(Math.trunc(rawDecimals), 0), 100);
      const min = this.getValidDataNumber(e, "min");
      const max = this.getValidDataNumber(e, "max");

      // Explicit opt-in for negative values (`data-negative`). Without it the
      // component stays positive-only by design: held values are forced through
      // Math.abs and the "-" key is blocked. Use together with a negative
      // `data-min` (min defaults to 0, which clamps negatives away anyway).
      const allowNegative = e.hasAttribute("data-negative");

      // HTML-defined disabled (data-disabled attribute), like Switch checkbox.disabled
      if (e.hasAttribute("data-disabled")) {
        if (Number(input.value) <= min) input.value = min.toFixed(step);
        if (max !== 0) {
          if (Number(input.value) >= max) input.value = max.toFixed(step);
        } else {
          input.value = Number(input.value).toFixed(step);
        }
        this.disableEl(e);
        e.addEventListener(
          "click",
          (ev) => {
            ev.preventDefault();
            ev.stopImmediatePropagation();
          },
          { capture: true, signal },
        );
        return;
      }

      // Optional unit appended to the screen-reader text (e.g. `data-unit="items"`
      // → "5 items"). Without it `aria-valuetext` is just the value — no
      // hardcoded English word.
      const unit = e.getAttribute("data-unit")?.trim();
      const updateAria = (val: string) => {
        e.setAttribute("aria-valuenow", String(val));
        e.setAttribute("aria-valuetext", unit ? `${val} ${unit}` : String(val));
      };

      // Single source of truth for "write a value": clamp, format, sync the
      // +/- buttons and aria. Emits the change event only when not silent.
      const applyValue = (raw: string | number, silent: boolean) => {
        let val = Number(raw);
        if (Number.isNaN(val)) val = min; // e.g. a lone "-" left in the input
        if (val < min) val = min;
        if (max !== 0 && val > max) val = max;
        input.value = val.toFixed(step);
        this.state(val, btnDown, btnUp, min, max);
        updateAria(input.value);
        if (!silent) this.customEvent(input, input.value);
      };
      this.valueControls.set(e, applyValue);

      if (Number(input.value) <= min) input.value = min.toFixed(step);

      if (max !== 0) {
        if (Number(input.value) >= max) input.value = max.toFixed(step);
        if (max) e.setAttribute("aria-valuemax", max.toFixed(step));
      } else {
        input.value = Number(input.value).toFixed(step);
      }

      if (min) e.setAttribute("aria-valuemin", min.toFixed(step));

      this.state(Number(input.value), btnDown, btnUp, min, max);
      updateAria(input.value);

      let timerId: number | null = null;

      const adjust = (direction: 1 | -1, speed: number = 1) => {
        if (!allowNegative) {
          input.value = String(Math.abs(Number(input.value)));
        }
        let val = parseFloat(input.value) || 0;
        val += (direction * speed) / Math.pow(10, step);
        if (direction === 1 && max !== 0 && val > max) val = max;
        if (direction === -1 && val < min) val = min;
        input.value = val.toFixed(step);
        this.state(Number(input.value), btnDown, btnUp, min, max);
        updateAria(input.value);

        return input.value;
      };

      // Set on every repeat tick. Ticks adjust silently; the accumulated
      // change is emitted exactly once when the hold stops, and the trailing
      // click uses this flag to know the hold already applied the change
      // (no extra step, no second event).
      let holdTicked = false;

      const startTimer = (action: () => void, ms: number = 150) => {
        if (timerId !== null) return;
        holdTicked = false;
        timerId = window.setInterval(action, ms);
      };

      const stopTimer = () => {
        if (timerId === null) return;
        clearInterval(timerId);
        timerId = null;
        if (holdTicked) this.customEvent(input, input.value);
      };

      const holdTick = (
        direction: 1 | -1,
        speed: number,
        btn: HTMLButtonElement,
      ) => {
        holdTicked = true;
        adjust(direction, speed);
        // adjust() -> state() may have just disabled the held button (value
        // reached min/max). A disabled button receives no mouseup/mouseleave/
        // click, so nothing else can stop the timer or emit the change —
        // do both here.
        if (btn.disabled) {
          stopTimer();
          holdTicked = false; // no click will follow from a disabled button
        }
      };

      const bindButton = (
        btn: HTMLButtonElement,
        direction: 1 | -1,
        ms: number,
      ) => {
        // hold
        btn.addEventListener(
          "mousedown",
          (e) => {
            const speed: number = e.shiftKey ? 3 : 1;
            startTimer(() => holdTick(direction, speed, btn), ms);
          },
          { signal },
        );

        btn.addEventListener(
          "touchstart",
          () => startTimer(() => holdTick(direction, 1, btn), ms),
          { signal },
        );

        // released on the button: stop (emits); the click that follows
        // consumes holdTicked
        ["mouseup", "touchend"].forEach((event) => {
          btn.addEventListener(event, stopTimer, { signal });
        });

        // pointer lost: stop (emits) and clear the flag — no click will
        // follow, so the next real click must not be swallowed
        ["mouseleave", "touchcancel"].forEach((event) => {
          btn.addEventListener(
            event,
            () => {
              stopTimer();
              holdTicked = false;
            },
            { signal },
          );
        });

        // once click
        btn.addEventListener(
          "click",
          (e) => {
            if (holdTicked) {
              // the hold already applied and emitted this change
              holdTicked = false;
              return;
            }
            if (timerId !== null) return; // still repeating

            const speed: number = e.shiftKey ? 3 : 1;
            result = adjust(direction, speed);
            this.ripple(btn);
            this.customEvent(input, result);
          },
          { signal },
        );
      };

      // Intentionally different cadences: "+" is coarse (can overshoot),
      // "−" repeats faster for precise repositioning afterwards.
      bindButton(btnUp, 1, 150);
      bindButton(btnDown, -1, 100);

      input.addEventListener(
        "keydown",
        (e: KeyboardEvent) => {
          const key = e.key;
          const speed: number = e.shiftKey ? 5 : 1;

          const allowedKeys = [
            "Backspace",
            "Delete",
            "ArrowLeft",
            "ArrowRight",
            "Tab",
            "Enter",
            "Home",
            "End",
          ];

          if (
            allowedKeys.includes(key) ||
            ((e.ctrlKey || e.metaKey) &&
              ["a", "c", "v", "x"].includes(key.toLowerCase()))
          ) {
            return;
          }

          if (["e", "+"].includes(key)) {
            e.preventDefault();
            return;
          }

          if (key === "-") {
            // Allowed only with the data-negative opt-in, typed at the start
            // of the value, and at most one (unless the selection replaces it).
            const caretAtStart = input.selectionStart === 0;
            const selectionReplaces = (input.selectionEnd ?? 0) > 0;
            if (
              !allowNegative ||
              !caretAtStart ||
              (input.value.includes("-") && !selectionReplaces)
            ) {
              e.preventDefault();
            }
            return;
          }

          if (key === "ArrowUp" || key === "ArrowDown") {
            e.preventDefault();

            adjust(key === "ArrowUp" ? 1 : -1, speed);

            return;
          }

          const normalizedKey = key === "," ? "." : key;
          const isNumeric = /^[0-9]$/.test(normalizedKey);
          const isDot = normalizedKey === ".";
          const alreadyHasDot = input.value.includes(".");

          if (
            (step === 0 && !isNumeric) ||
            (step > 0 && !(isNumeric || isDot)) ||
            (isDot && alreadyHasDot)
          ) {
            e.preventDefault();
          }
        },
        { signal },
      );

      input.addEventListener(
        "keyup",
        (e: KeyboardEvent) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            this.customEvent(input, input.value);
          }
        },
        { signal },
      );

      input.addEventListener("change", () => applyValue(input.value, false), {
        signal,
      });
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

  private customEvent(e: HTMLInputElement, val: string) {
    const data = {
      detail: { id: e.id, value: val },
      bubbles: true,
    };

    if (this.debug) console.log("CustomEvent: data.detail ", data.detail);

    e.dispatchEvent(new CustomEvent("ui-spinbox-change", data));
  }
}
