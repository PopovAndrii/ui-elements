declare global {
  interface Window {
    __UIselectGlobalClickInitialized?: boolean;
  }
}

interface SelectorMap {
  idPrefix: string;
  main: string;
  selected: string;
  arrow: string;
  optionsList: string;
  excludedItems: Array<string>;
}

export class Select {
  private selectors: SelectorMap;
  private main: NodeListOf<HTMLElement>;

  constructor(selectors: Partial<SelectorMap> = {}) {
    const defaultSelectors: SelectorMap = {
      idPrefix: "UI-option-",
      main: "UIselect",
      selected: "UIselect-selected",
      arrow: "UIselect-arrow",
      optionsList: "UIselect-options",
      excludedItems: ["divider", "test"], // class=""
    };

    this.selectors = { ...defaultSelectors, ...selectors };

    this.main = document.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );

    this.event();
    Select.initGlobalListener(this.selectors);
  }

  private filterExcluded(
    elements: NodeListOf<HTMLElement> | HTMLElement[],
    exclude: Array<string | HTMLElement>,
  ): HTMLElement[] {
    return Array.from(elements).filter((el) => {
      return !exclude.some((rule) => {
        if (typeof rule === "string") {
          return el.classList.contains(rule) || el.id === rule;
        }
        return el === rule;
      });
    });
  }

  private event(): void {
    this.main.forEach((e) => {
      const input = e.querySelector<HTMLInputElement>(
        `.${this.selectors.main} input[type='hidden']`,
      );

      try {
        if (!input) {
          throw new Error(`<input type="hidden" name="YouUniqueId">`);
        }
      } catch (error) {
        return console.warn("Not found:", (error as Error).message);
      }

      const selected = e.querySelector<HTMLElement>(
        `.${this.selectors.selected}`,
      )!;

      const selectedArrow = e.querySelector<HTMLElement>(
        `.${this.selectors.arrow}`,
      )!;

      const optionsList = e.querySelector<HTMLElement>(
        `.${this.selectors.optionsList}`,
      )!;

      if (selectedArrow) {
        selectedArrow.addEventListener("click", () => {
          this.toggle(e, optionsList);
        });
      }

      selected.addEventListener("click", () => {
        this.toggle(e, optionsList);
      });

      e.addEventListener("click", () => {
        this.itemsPosition(optionsList);
      });

      // clear the array of markup elements
      const items = optionsList.querySelectorAll<HTMLElement>("li");
      const itemsClean: HTMLElement[] = this.filterExcluded(
        items,
        this.selectors.excludedItems,
      );

      const itemDefault = e.querySelector<HTMLElement>(
        "[aria-selected='true']",
      );

      if (itemDefault) {
        this.defaultSelect(e, itemDefault, selected, input);
      }

      // set value using keyboard
      this.itemArrow(e, optionsList, itemsClean, selected, input);
      // set the value with a click
      this.items(e, optionsList, itemsClean, selected, input);
    });
  }

  private itemArrow(
    e: HTMLElement,
    optionsList: HTMLElement,
    items: HTMLElement[],
    selected: HTMLElement,
    input: HTMLInputElement,
  ): void {
    let index: number = -1;

    const mainBtnText: string = selected.textContent
      ? selected.textContent
      : "";

    e.addEventListener("keydown", (el) => {
      const len = items.length;

      if (el.key === "ArrowDown") {
        el.preventDefault();

        // arrow on colapse block
        if (e.getAttribute("aria-expanded") === "false") {
          this.toggle(e, optionsList);
        }

        index = (index + 1) % len;

        selected.textContent = items[index].textContent;
        items.forEach((el) => el.removeAttribute("aria-selected"));
        items[index].setAttribute("aria-selected", "true");

        const id = items[index].id || `${this.selectors.idPrefix}${index}`;

        e.setAttribute("aria-activedescendant", id);

        items[index].scrollIntoView({ block: "nearest" });
      } else if (el.key === "ArrowUp") {
        el.preventDefault();
        index = (index - 1 + len) % len;

        selected.textContent = items[index].textContent;
        items.forEach((el) => el.removeAttribute("aria-selected"));
        items[index].setAttribute("aria-selected", "true");

        const id = items[index].id || `${this.selectors.idPrefix}${index}`;

        e.setAttribute("aria-activedescendant", id);

        items[index].scrollIntoView({ block: "nearest" });
      } else if (el.key === "Enter" || el.key === " ") {
        el.preventDefault();

        if (index >= 0) {
          selected.textContent = items[index].textContent;

          items.forEach((el) => el.removeAttribute("aria-selected"));
          items[index].setAttribute("aria-selected", "true");

          const id = items[index].id || `${this.selectors.idPrefix}${index}`;

          e.setAttribute("aria-activedescendant", id);

          input.value = String(items[index].dataset.value);

          this.costomEvent(e, input.value);

          this.close(e, optionsList);
        } else {
          this.toggle(e, optionsList);
        }
      } else if (el.key === "Escape") {
        if (!e.getAttribute("aria-activedescendant")) {
          selected.textContent = mainBtnText;
        }
        this.close(e, optionsList);
      }
    });
  }

  private itemsPosition(optionsList: HTMLElement): void {
    const selected = optionsList.querySelector(
      '[aria-selected="true"]',
    ) as HTMLElement | null;

    if (selected) {
      // @TODO calculate exclude elements
      // const selectedCenterInList =
      //   selected.offsetTop + selected.offsetHeight / 2;

      // const rootCenter = e.offsetHeight / 2;

      // const shift = rootCenter - selectedCenterInList;

      // const menuHeight = optionsList.offsetHeight;
      // const maxUpShift = 0;
      // const maxDownShift = e.offsetHeight - menuHeight;

      // const safeShift = Math.min(maxUpShift, Math.max(maxDownShift, shift));

      // optionsList.style.top = `${safeShift}px`;

      selected.scrollIntoView({ block: "nearest" });
    }
  }

  private items(
    e: HTMLElement,
    optionsList: HTMLElement,
    items: HTMLElement[],
    selected: HTMLElement,
    input: HTMLInputElement,
  ): void {
    items.forEach((item, i) => {
      item.addEventListener("click", () => {
        const current = items[i];

        if (current) {
          selected.textContent = current.textContent;
          items.forEach((el) => el.removeAttribute("aria-selected"));
          current.setAttribute("aria-selected", "true");

          // for real html id
          const id = current.id || `${this.selectors.idPrefix}${i}`;

          e.setAttribute("aria-expanded", "false");
          e.setAttribute("aria-activedescendant", id);

          input.value = String(items[i].dataset.value);

          this.costomEvent(e, input.value);

          // if multiply - set if
          this.close(e, optionsList);
        }
      });
    });
  }

  private defaultSelect(
    e: HTMLElement,
    item: HTMLElement,
    selected: HTMLElement,
    input: HTMLInputElement,
  ) {
    if (item) {
      input.setAttribute("value", item.dataset.value ?? "");
      selected.textContent = item.textContent ?? "";

      e.setAttribute("aria-activedescendant", item.id || "");
    }
  }

  private costomEvent(e: HTMLElement, val: string) {
    e.dispatchEvent(
      new CustomEvent("change", {
        detail: { val },
        bubbles: true,
      }),
    );
  }
  private toggle(e: HTMLElement, optionsList: HTMLElement): void {
    Select.closeAll(this.selectors);
    if (optionsList.hidden) {
      optionsList.hidden = false;
      e.setAttribute("aria-expanded", "true");
    } else {
      this.close(e, optionsList);
    }
  }

  private close(e: HTMLElement, optionsList: HTMLElement): void {
    optionsList.hidden = true;
    e.setAttribute("aria-expanded", "false");
  }

  static closeAll(map: SelectorMap) {
    document.querySelectorAll<HTMLElement>(`.${map.main}`).forEach((e) => {
      const optionsList = e.querySelector<HTMLElement>(`.${map.optionsList}`)!;
      optionsList.hidden = true;
      e.setAttribute("aria-expanded", "false");
    });
  }

  static initGlobalListener(map: SelectorMap) {
    if (window.__UIselectGlobalClickInitialized) return;
    document.addEventListener("click", (event) => {
      const target = event.target as Node;
      const isInsideAny = [...document.querySelectorAll(`.${map.main}`)].some(
        (el) => el.contains(target),
      );

      if (!isInsideAny) Select.closeAll(map);
    });
    window.__UIselectGlobalClickInitialized = true;
  }
}
