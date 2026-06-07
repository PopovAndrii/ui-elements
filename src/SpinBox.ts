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

export class SpinBox {
  private selectors: SelectorMap;
  private spinBoxes: NodeListOf<HTMLElement> | null = null;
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
    this.spinBoxes?.forEach((el) => delete el.dataset.uispBound);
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

  public setValue(el: HTMLElement, value: string | number): void {
    const input = el.querySelector<HTMLInputElement>(
      `.${this.selectors.input}`,
    );
    if (!input) {
      if (this.debug) console.warn("UISpinBox: input not found");
      return;
    }
    input.value = String(value);
    input.dispatchEvent(new Event("change"));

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

      const input = e.querySelector(
        `.${this.selectors.input}`,
      ) as HTMLInputElement;

      if (this.debug) {
        if (!btns) {
          console.log(`Buttons (${this.selectors.btn}) not found in container`);
        }

        if (!input) {
          console.log(`Input (${this.selectors.input}) not found in container`);
        }
      }

      const btnDown = btns[0];
      const btnUp = btns[1];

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

      const updateAria = (val: string) => {
        e.setAttribute("aria-valuenow", String(val));
        e.setAttribute("aria-valuetext", `${val} items`);
      };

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
        input.value = String(Math.abs(Number(input.value)));
        let val = parseFloat(input.value) || 0;
        val += (direction * speed) / Math.pow(10, step);
        if (direction === 1 && max !== 0 && val > max) val = max;
        if (direction === -1 && val < min) val = min;
        input.value = val.toFixed(step);
        this.state(Number(input.value), btnDown, btnUp, min, max);
        updateAria(input.value);

        return input.value;
      };

      const startTimer = (action: () => void, ms: number = 150) => {
        if (timerId !== null) return;
        timerId = window.setInterval(action, ms);
      };

      const stopTimer = () => {
        if (timerId !== null) {
          clearInterval(timerId);
          timerId = null;
        }
      };

      // hold
      btnUp.addEventListener(
        "mousedown",
        (e) => {
          const speed: number = e.shiftKey ? 3 : 1;
          startTimer(() => adjust(1, speed));
        },
        { signal },
      );
      btnUp.addEventListener("touchstart", () => startTimer(() => adjust(1)), {
        signal,
      });

      // lost
      ["mouseup", "mouseleave", "mouseout", "touchend", "touchcancel"].forEach(
        (event) => {
          btnUp.addEventListener(event, stopTimer, { signal });
        },
      );

      // once click
      btnUp.addEventListener(
        "click",
        (e) => {
          const speed: number = e.shiftKey ? 3 : 1;

          // block when holding
          if (timerId === null) {
            result = adjust(1, speed);
            this.ripple(btnUp);
            this.customEvent(input, result);
          }
        },
        { signal },
      );

      btnDown.addEventListener(
        "click",
        (e) => {
          const speed: number = e.shiftKey ? 3 : 1;
          if (timerId === null) {
            result = adjust(-1, speed);
            this.ripple(btnDown);
            this.customEvent(input, result);
          }
        },
        { signal },
      );

      btnDown.addEventListener(
        "mousedown",
        (e) => {
          const speed: number = e.shiftKey ? 3 : 1;
          startTimer(() => adjust(-1, speed), 100);
        },
        { signal },
      );

      btnDown.addEventListener(
        "touchstart",
        () => startTimer(() => adjust(-1), 100),
        { signal },
      );

      ["mouseup", "mouseleave", "mouseout", "touchend", "touchcancel"].forEach(
        (event) => {
          btnDown.addEventListener(event, stopTimer, { signal });
        },
      );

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

          if (["e", "+", "-"].includes(key)) {
            e.preventDefault();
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

      input.addEventListener(
        "change",
        () => {
          if (Number(input.value) < min) input.value = min.toFixed(step);

          if (Number(input.value) > max && max !== 0) {
            input.value = max.toFixed(step);
          } else {
            input.value = Number(input.value).toFixed(step);
          }

          this.state(Number(input.value), btnDown, btnUp, min, max);
          this.customEvent(input, input.value);
        },
        { signal },
      );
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
