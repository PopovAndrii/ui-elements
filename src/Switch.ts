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

      if (checkbox?.disabled) {
        console.log(checkbox);
        e.setAttribute("tabindex", "-1");
        e.setAttribute("aria-disabled", "true");

        e.addEventListener(
          "click",
          (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
          },
          // stop click
          { capture: true, signal },
        );
      }

      if (checkbox) {
        if (checkbox.checked) {
          e.setAttribute("aria-checked", "true");
        } else {
          e.setAttribute("aria-checked", "false");
        }

        /* for labal */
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

              this.customEvent(input, String(true));
            } else if (el.key === "ArrowLeft") {
              checkbox.checked = false;
              e.setAttribute("aria-checked", String(checkbox.checked));
              el.preventDefault();

              this.customEvent(input, String(false));
            }
          },
          { signal },
        );
      }
    });
  }
  /**
   * Sets the state of a specific switch by its ID.
   * @param id ID of the internal input element
   * @param checked State (true/false)
   */
  public setValue(id: string, value: boolean) {
    this.main?.forEach((e) => {
      const checkbox = e.querySelector<HTMLInputElement>(`input#${id}`);
      if (checkbox) {
        checkbox.checked = value;

        if (this.dbug) console.log("SetValue:", checkbox.checked);

        e.setAttribute("aria-checked", String(value));
        this.customEvent(checkbox, String(value));
      }
    });
  }

  private customEvent(e: HTMLInputElement, val: string) {
    const data = {
      detail: { id: e.id, value: val },
      bubbles: true,
    };

    if (this.dbug) console.log("CustomEvent:", data.detail);

    e.dispatchEvent(new CustomEvent("ui-switch-change", data));
  }
}
