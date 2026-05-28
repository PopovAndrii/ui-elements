interface SelectorMap {
  main: string;
}

export class Button {
  private selectors: SelectorMap;
  private buttons: NodeListOf<HTMLElement> | null = null;
  private abortController: AbortController = new AbortController();
  private dbug: boolean;

  constructor(selectors: Partial<SelectorMap> = {}, dbug = false) {
    this.dbug = dbug;

    const defaultSelectors: SelectorMap = {
      main: "UIb",
    };

    this.selectors = { ...defaultSelectors, ...selectors };
    this.buttons = document.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );

    this.#event();
  }

  public setValue(el: HTMLElement, value: string, label?: string): void {
    el.dataset.value = value;
    if (el.tagName === "A") (el as HTMLAnchorElement).href = value;
    if (label !== undefined) el.textContent = label;

    if (el.closest(".ui-no-flash")) return;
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
    this.buttons?.forEach((el) => this.disableEl(el));

    if (this.abortController) {
      this.abortController.abort();
    }

    this.buttons = null;

    return;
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

  #event() {
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    this.buttons?.forEach((btn) => {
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
          if (btn.tagName === "A") ev.preventDefault();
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
      console.warn(`Button data-value="" Not set!`);
      return;
    }

    const data = {
      detail: { id: e.id, value: val },
      bubbles: true,
    };

    if (this.dbug) console.info("Button CustomEvent:", data.detail);

    e.dispatchEvent(new CustomEvent("ui-button-change", data));
  }
}
