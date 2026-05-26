interface SelectorMap {
  main: string;
}

export class Button {
  private selectors: SelectorMap;
  private buttons: NodeListOf<HTMLElement> | null = null;
  private abortController: AbortController = new AbortController();
  private dbug: boolean;

  constructor(selectors: Partial<SelectorMap> = {}, dbug = true) {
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
    if (label !== undefined) el.textContent = label;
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
    (el as HTMLButtonElement).disabled = true;
  }

  #event() {
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    this.buttons?.forEach((btn) => {
      if (!btn.hasAttribute("data-originally-disabled")) {
        btn.setAttribute(
          "data-originally-disabled",
          String((btn as HTMLButtonElement).disabled),
        );
      }
      (btn as HTMLButtonElement).disabled =
        btn.getAttribute("data-originally-disabled") === "true";

      if ((btn as HTMLButtonElement).disabled) return;

      btn.addEventListener(
        "click",
        () => {
          this.customEvent(btn, String(btn.dataset.value));
        },
        { signal },
      );
    });
  }

  private customEvent(e: HTMLElement, val: string) {
    if (!val || val === "undefined" || val.trim() === "") {
      console.warn(`Button data-value="" Not set!`);
      // throw new Error(`Button: ${e.nodeName} value is empty`);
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
