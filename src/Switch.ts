interface SelectorMap {
  main: string;
  label: string;
}

export class Switch {
  private selectors: SelectorMap;
  private main: NodeListOf<HTMLElement>;

  constructor(selectors: Partial<SelectorMap> = {}) {
    const defaultSelectors: SelectorMap = {
      main: "UIsw",
      label: "UIsw-label",
    };

    this.selectors = { ...defaultSelectors, ...selectors };

    this.main = document.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );

    this.#event();
  }

  #event() {
    this.main.forEach((e) => {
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

        e.addEventListener("click", () => {
          checkbox.checked = !checkbox.checked;
          e.setAttribute("aria-checked", String(checkbox.checked));
        });

        e.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight") {
            checkbox.checked = true;
            setAria(String(checkbox.checked));
            e.preventDefault();
          } else if (e.key === "ArrowLeft") {
            checkbox.checked = false;
            setAria(String(checkbox.checked));
            e.preventDefault();
          }
        });
      }

      const setAria = (val: string) => {
        e.setAttribute("aria-checked", String(val));
      };
    });
  }
}
