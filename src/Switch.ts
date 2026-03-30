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
          (el) => {
            if ((el.target as HTMLElement).tagName === "INPUT") return;

            const isLabelClick = (el.target as HTMLElement).closest("label");

            if (!isLabelClick) checkbox.checked = !checkbox.checked;

            const input = e.querySelector("input") as HTMLInputElement;
            this.costomEvent(input, String(input?.checked));
            e.setAttribute("aria-checked", String(checkbox.checked));
          },
          { signal },
        );

        e.addEventListener(
          "keydown",
          (el) => {
            const input = e.querySelector("input") as HTMLInputElement;

            if (el.key === "ArrowRight") {
              checkbox.checked = true;
              e.setAttribute("aria-checked", String(checkbox.checked));
              el.preventDefault();

              this.costomEvent(input, String(true));
            } else if (el.key === "ArrowLeft") {
              checkbox.checked = false;
              e.setAttribute("aria-checked", String(checkbox.checked));
              el.preventDefault();

              this.costomEvent(input, String(false));
            }
          },
          { signal },
        );
      }
    });
  }

  private costomEvent(e: HTMLInputElement, val: string) {
    const data = {
      detail: { id: e.id, value: val },
      bubbles: true,
    };

    if (this.dbug) console.log("CostomEvent:", data.detail);

    e.dispatchEvent(new CustomEvent("ui-switch-change", data));
  }
}
