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

  public destroy() {
    if (this.abortController) {
      this.abortController.abort();
    }

    this.buttons = null;

    return;
  }

  #event() {
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    this.buttons?.forEach((btn) => {
      btn.addEventListener(
        "click",
        () => {
          this.costomEvent(btn, String(btn.dataset.value));
        },
        { signal },
      );
    });
  }

  private costomEvent(e: HTMLElement, val: string) {
    if (!val || val === "undefined" || val.trim() === "") {
      console.log(`Button data-value="" Not set!`);
      // throw new Error(`Button: ${e.nodeName} value is empty`);
      return;
    }

    if (this.dbug)
      console.log(`CostomEvent: { detail: ${val}, bubbles: true }`);

    e.dispatchEvent(
      new CustomEvent("ui-button-change", {
        detail: { val },
        bubbles: true,
      }),
    );
  }
}
