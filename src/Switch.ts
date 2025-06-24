interface SelectorMap {
  main: string;
  label: string;
}

export class Switch {
  private selectors: SelectorMap;
  private main: NodeListOf<HTMLElement>;

  constructor(selectors: Partial<SelectorMap> = {}) {
    const defaultSelectors: SelectorMap = {
      main: "spin-box",
      label: "UIswitch-label",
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
      if (label) {
        const inputOn = e.querySelector(
          "input[type='radio']:checked",
        ) as HTMLInputElement;

        const inputOff = e.querySelector(
          "input[type='radio']:not(:checked)",
        ) as HTMLInputElement;

        if (inputOff !== null && inputOn !== null) {
          label.addEventListener("click", () => {
            if (inputOn.checked) {
              inputOff.checked = true;
            } else {
              inputOn.checked = true;
            }
          });
        }

        const updateAria = (val: string) => {
          e.setAttribute("aria-label", String(val));
        };

        updateAria(label.innerText);
      }
    });
  }
}
