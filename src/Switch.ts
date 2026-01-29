interface SelectorMap {
  main: string;
  label: string;
}

export class Switch {
  private selectors: SelectorMap;
  private main: NodeListOf<HTMLElement> | null = null;
  private abortController: AbortController = new AbortController();
  private dbug: boolean;

  constructor(selectors: Partial<SelectorMap> = {}, dbug = false) {
    this.dbug = dbug;

    const defaultSelectors: SelectorMap = {
      main: "UIsw",
      label: "UIsw-label",
    };

    this.selectors = { ...defaultSelectors, ...selectors };

    this.main = document.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );

    this.event();
  }

  public destroy() {
    if (this.abortController) {
      this.abortController.abort();
    }

    this.main = null;

    return;
  }

  private event() {
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    this.main?.forEach((e) => {
      const label = e.querySelector<HTMLElement>(`.${this.selectors.label}`)!;
      const checkbox = e.querySelector<HTMLInputElement>("input");

      if (label && label.id) {
        e.setAttribute("aria-labelledby", label.id);
      }

      if (checkbox) {
        if (checkbox.checked) {
          e.setAttribute("aria-checked", "true");
        } else {
          e.setAttribute("aria-checked", "false");
        }

        e.addEventListener(
          "click",
          () => {
            checkbox.checked = !checkbox.checked;

            const input = e.querySelector("input") as HTMLInputElement;
            this.costomEvent(e, String(input?.checked));
            e.setAttribute("aria-checked", String(checkbox.checked));
          },
          { signal },
        );

        e.addEventListener(
          "keydown",
          (el) => {
            if (el.key === "ArrowRight") {
              checkbox.checked = true;
              e.setAttribute("aria-checked", String(checkbox.checked));
              el.preventDefault();

              this.costomEvent(e, String(true));
            } else if (el.key === "ArrowLeft") {
              checkbox.checked = false;
              e.setAttribute("aria-checked", String(checkbox.checked));
              el.preventDefault();

              this.costomEvent(e, String(false));
            }
          },
          { signal },
        );
      }
    });
  }

  private costomEvent(e: HTMLElement, val: string) {
    if (this.dbug)
      console.log(`CostomEvent: { detail: ${val}, bubbles: true }`);

    e.dispatchEvent(
      new CustomEvent("ui-switch-change", {
        detail: { val },
        bubbles: true,
      }),
    );
  }
}
