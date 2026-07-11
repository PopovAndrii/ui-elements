interface SelectorMap {
  idPrefix: string;
  main: string;
  selected: string;
  arrow: string;
  optionsList: string;
  search: string;
  items: string;
  flash: string;
  dropUp: string;
  excludedItems: Array<string>;
}

interface InitOptions {
  /** Limit scanning to this subtree instead of the whole document. */
  root?: Document | HTMLElement;
  /** Auto re-scan on DOM changes inside the root (debounced MutationObserver). */
  observe?: boolean;
}

/**
 * Custom dropdown with optional search filtering and keyboard navigation.
 *
 * ⚠️ DOM-driven: this class renders nothing — it scans for `.UIselect` markup
 * you wrote and binds it. The class names are the binding hooks, so TypeScript
 * cannot validate them. An option's payload is its `data-value`; the hidden
 * `<input>` carries the selection into a plain form POST.
 *
 * ```html
 * <div class="UIselect" id="fruit" tabindex="0" role="listbox" aria-haspopup="listbox">
 *   <span class="UIselect-selected">Pick a fruit</span>
 *   <span class="UIselect-arrow">&#9662;</span>
 *   <input type="hidden" name="fruit">
 *   <ul class="UIselect-options" hidden>
 *     <li class="UIselect-options__search" role="search">
 *       <input type="text" aria-label="Search options">
 *     </li>
 *     <li class="UIselect-options__items" role="presentation">
 *       <ul role="group">
 *         <li role="option" data-value="1">Apple</li>
 *         <li role="option" data-value="2">Pear</li>
 *       </ul>
 *     </li>
 *   </ul>
 * </div>
 * ```
 *
 * Drop `.UIselect-options__search` for a select without a filter. Emits
 * `ui-select-change` → `{ id, value }`. Disable via `data-disabled`.
 *
 * The control ships `align-self: end` so it bottom-aligns under a `.UIlabel`
 * caption in a form row; outside a form row, centre it yourself.
 *
 * Full contract (full selector map, modifiers): `llms.txt` at the package root.
 */
export class Select {
  private selectors: SelectorMap;
  private main: NodeListOf<HTMLElement> | null = null;
  private itemArrowInitialized = new WeakSet<HTMLElement>();
  private abortController: AbortController = new AbortController();
  private globalAbortController: AbortController = new AbortController();
  private debug: boolean;
  private root: Document | HTMLElement;
  private observer: MutationObserver | null = null;
  private rescanTimer: number | null = null;

  private selectMap = new Map<
    HTMLElement,
    {
      input: HTMLInputElement;
      selected: HTMLElement;
    }
  >();

  constructor(
    selectors: Partial<SelectorMap> = {},
    debug = false,
    options: InitOptions = {},
  ) {
    this.debug = debug;
    this.root = options.root ?? document;

    const defaultSelectors: SelectorMap = {
      idPrefix: "UI-option-",
      main: "UIselect",
      selected: "UIselect-selected",
      arrow: "UIselect-arrow",
      optionsList: "UIselect-options",
      search: "UIselect-options__search",
      items: "UIselect-options__items",
      flash: "UIselect--flash",
      dropUp: "UIselect-options--up",
      excludedItems: ["divider", "test"], // class=""
    };

    this.selectors = { ...defaultSelectors, ...selectors };

    this.scan();
    this.initGlobalListener(this.selectors);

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

  private filterSearch(items: HTMLElement[], query: string): HTMLElement[] {
    const cleanQuery = query.trim().toLowerCase();

    return items.filter((item) => {
      const dataValue = item.dataset.value?.toLowerCase() || "";
      const text = item.textContent?.toLowerCase() || "";

      return dataValue.includes(cleanQuery) || text.includes(cleanQuery);
    });
  }

  public destroy() {
    this.observer?.disconnect();
    this.observer = null;
    if (this.rescanTimer !== null) {
      clearTimeout(this.rescanTimer);
      this.rescanTimer = null;
    }
    Select.closeAll(this.selectors);
    this.abortController.abort();
    this.main?.forEach((el) => delete el.dataset.uiselBound);
    this.selectMap.clear();
    this.itemArrowInitialized = new WeakSet<HTMLElement>();
    this.main = null;
    this.abortController = new AbortController(); // reusable for re-scan
    // NOTE: globalAbortController is intentionally left intact so the
    // outside-click listener survives destroy()+scan() rebind cycles.
  }

  /** Full teardown: destroy() plus the lifetime-scoped global listener. */
  public dispose() {
    this.destroy();
    this.globalAbortController.abort();
  }

  private disableEl(el: HTMLElement): void {
    el.setAttribute("tabindex", "-1");
    el.setAttribute("aria-disabled", "true");
  }

  /**
   * Selects the option whose `data-value` matches.
   *
   * Unified `setValue(el, value, options)` signature shared across components.
   * @param el The `.UIselect` element.
   * @param value Value of the option to select.
   * @param silent When `true`, the `ui-select-change` event is not emitted.
   * @param flash When `false`, the flash animation is skipped (default `true`).
   */
  public setValue(
    el: HTMLElement,
    value: string | number,
    {
      silent = false,
      flash = true,
    }: { silent?: boolean; flash?: boolean } = {},
  ): void {
    const refs = this.selectMap.get(el);
    if (!refs) {
      if (this.debug) console.warn("UISelect: element not registered");
      return;
    }

    const { input, selected } = refs;

    // A fresh querySelector every time will pick up dynamic options
    const optionsList = el.querySelector<HTMLElement>(
      `.${this.selectors.optionsList}`,
    );
    if (!optionsList) return;

    const items = Array.from(
      optionsList.querySelectorAll<HTMLElement>(
        `.${this.selectors.items} ul li`,
      ),
    );

    const itemsClean = this.filterExcluded(items, this.selectors.excludedItems);

    const target = itemsClean.find(
      (e) => String(e.dataset.value) === String(value),
    );

    if (!target) {
      if (this.debug) console.warn(`UISelect: value "${value}" not found`);
      return;
    }

    itemsClean.forEach((e) => e.removeAttribute("aria-selected"));
    target.setAttribute("aria-selected", "true");

    selected.textContent = target.textContent ?? "";
    input.value = String(value);
    input.setAttribute("value", String(value));

    el.setAttribute(
      "aria-activedescendant",
      target.id || `${this.selectors.idPrefix}${itemsClean.indexOf(target)}`,
    );

    if (!silent) this.customEvent(el, String(value));

    if (flash && !el.closest(".ui-no-flash")) {
      el.classList.remove(this.selectors.flash);
      void el.offsetWidth;
      el.classList.add(this.selectors.flash);
      el.addEventListener(
        "animationend",
        () => el.classList.remove(this.selectors.flash),
        { once: true },
      );
    }
  }

  /** Bind every not-yet-bound `.UIselect`. Safe to call repeatedly (SPA re-render). */
  public scan(): void {
    this.main = this.root.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );
    const signal = this.abortController.signal;

    this.main.forEach((e) => {
      if (e.dataset.uiselBound) return; // already bound → skip (no double-bind)

      const input = e.querySelector<HTMLInputElement>("input[type='hidden']");

      try {
        if (!input) {
          throw new Error(`<input type="hidden" name="YourUniqueId">`);
        }
      } catch (error) {
        return console.warn("Not found:", (error as Error).message);
      }

      e.dataset.uiselBound = "1";

      const selected = e.querySelector<HTMLElement>(
        `.${this.selectors.selected}`,
      )!;

      const selectedArrow = e.querySelector<HTMLElement>(
        `.${this.selectors.arrow}`,
      )!;

      const optionsList = e.querySelector<HTMLElement>(
        `.${this.selectors.optionsList}`,
      )!;

      const search = e.querySelector<HTMLElement>(
        `.${this.selectors.search} input`,
      )!;

      // Re-enable after destroy()
      e.setAttribute("tabindex", "0");
      e.removeAttribute("aria-disabled");

      // HTML-defined disabled (data-disabled attribute)
      if (e.hasAttribute("data-disabled")) {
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

      this.selectMap.set(e, { input, selected });

      if (selectedArrow) {
        selectedArrow.addEventListener(
          "click",
          () => {
            this.toggle(e, optionsList);
          },
          { signal },
        );
      }

      selected.addEventListener(
        "click",
        () => {
          this.toggle(e, optionsList);
        },
        { signal },
      );

      e.addEventListener(
        "click",
        () => {
          this.itemsPosition(optionsList);
        },
        { signal },
      );

      // clear the array of markup elements
      const items = optionsList.querySelectorAll<HTMLElement>(
        `.${this.selectors.items} ul li`,
      );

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

      if (search) {
        search.addEventListener(
          "input",
          (event) => {
            const target = event.target as HTMLInputElement;
            const value = target.value.trim();

            // Toggle visibility in place instead of detaching/re-attaching
            // nodes — avoids reflow churn on every keystroke. When the query
            // is empty everything is shown again (including excluded items).
            const matches = value
              ? new Set(this.filterSearch(itemsClean, value))
              : null;

            items.forEach((li) => {
              li.hidden = matches ? !matches.has(li) : false;
            });

            this.itemArrow(e, optionsList, selected, input, signal);
          },
          { signal },
        );
      }

      // set value using keyboard
      this.itemArrow(e, optionsList, selected, input, signal);
      // set the value with a click
      this.items(e, optionsList, itemsClean, selected, input, signal);
    });
  }

  private itemArrow(
    e: HTMLElement,
    optionsList: HTMLElement,
    selected: HTMLElement,
    input: HTMLInputElement,
    signal: AbortSignal,
  ): void {
    if (this.itemArrowInitialized.has(e)) return; // already hung
    this.itemArrowInitialized.add(e);

    const mainBtnText: string = selected.textContent
      ? selected.textContent
      : "";

    const search = e.querySelector<HTMLElement>(
      `.${this.selectors.search} input`,
    )!;

    e.addEventListener(
      "keydown",
      (el) => {
        // Tab must move focus away naturally. Routing every keydown into the
        // search box (below) traps focus while the list is open, so close the
        // list and let the browser handle the focus move instead.
        if (el.key === "Tab") {
          this.close(e, optionsList);
          return;
        }

        if (search) search.focus();

        const rawItems: HTMLElement[] = Array.from(
          optionsList.querySelectorAll(`.${this.selectors.items} ul li`),
        );

        // Navigate only over real options: dividers etc. are excluded and
        // items hidden by the search filter are skipped.
        const items: HTMLElement[] = this.filterExcluded(
          rawItems,
          this.selectors.excludedItems,
        ).filter((item) => !item.hidden);

        const len = items.length;

        if (len === 0) return;

        // Derive the position from the current aria-selected item instead of
        // a persistent counter — navigation starts from the actual selection
        // and survives clicks, setValue and filter changes. -1 = none visible.
        const current = items.findIndex(
          (item) => item.getAttribute("aria-selected") === "true",
        );

        // Preview-select the item at `index`: label, aria and scroll. The
        // stale aria-selected is cleared on all items (a filtered-out one may
        // still carry it).
        const moveTo = (index: number) => {
          const item = items[index];
          selected.textContent = item.textContent;
          rawItems.forEach((it) => it.removeAttribute("aria-selected"));
          item.setAttribute("aria-selected", "true");
          e.setAttribute(
            "aria-activedescendant",
            item.id || `${this.selectors.idPrefix}${index}`,
          );
          item.scrollIntoView({ block: "nearest" });
        };

        if (el.key === "ArrowDown") {
          el.preventDefault();

          // arrow on a collapsed block opens it (checked via the actual
          // hidden state — aria-expanded is unset before the first toggle)
          if (optionsList.hidden) {
            this.toggle(e, optionsList);
          }

          moveTo((current + 1) % len);
        } else if (el.key === "ArrowUp") {
          el.preventDefault();

          moveTo(current <= 0 ? len - 1 : current - 1);
        } else if (el.key === "Enter") {
          el.preventDefault();

          if (optionsList.hidden) {
            // closed: Enter opens the list, never re-commits the old value
            this.toggle(e, optionsList);
          } else if (current >= 0) {
            // open: commit the highlighted option
            const item = items[current];
            selected.textContent = item.textContent;
            e.setAttribute(
              "aria-activedescendant",
              item.id || `${this.selectors.idPrefix}${current}`,
            );

            input.value = String(item.dataset.value);

            this.customEvent(e, input.value);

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
      },
      { signal },
    );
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
    signal: AbortSignal,
  ): void {
    items.forEach((item, i) => {
      item.addEventListener(
        "click",
        () => {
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

            this.customEvent(e, input.value);

            // if multiple - set if
            this.close(e, optionsList);
          }
        },
        { signal },
      );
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

  private customEvent(e: HTMLElement, val: string) {
    const data = {
      // detail: { val },
      detail: { id: e.id, value: val },
      bubbles: true,
    };

    if (this.debug) console.log("CustomEvent:", data.detail);

    e.dispatchEvent(new CustomEvent("ui-select-change", data));
  }

  private toggle(e: HTMLElement, optionsList: HTMLElement): void {
    Select.closeAll(this.selectors);
    if (optionsList.hidden) {
      optionsList.hidden = false;
      e.setAttribute("aria-expanded", "true");
      this.positionOptions(e, optionsList);
    } else {
      this.close(e, optionsList);
    }
  }

  /**
   * Flip the options list upward when it would overflow the bottom of the
   * viewport but there is more room above the control. Runs after the list
   * is made visible so its real height can be measured.
   */
  private positionOptions(e: HTMLElement, optionsList: HTMLElement): void {
    // Reset to the default (downward) state before measuring so a previous
    // flip doesn't skew the height/position read.
    optionsList.classList.remove(this.selectors.dropUp);

    const controlRect = e.getBoundingClientRect();
    const listHeight = optionsList.offsetHeight;
    const viewportHeight = window.innerHeight;

    const spaceBelow = viewportHeight - controlRect.bottom;
    const spaceAbove = controlRect.top;

    if (spaceBelow < listHeight && spaceAbove > spaceBelow) {
      optionsList.classList.add(this.selectors.dropUp);
    }
  }

  private close(e: HTMLElement, optionsList: HTMLElement): void {
    optionsList.hidden = true;
    e.setAttribute("aria-expanded", "false");
    optionsList.classList.remove(this.selectors.dropUp);
  }

  static closeAll(map: SelectorMap) {
    document.querySelectorAll<HTMLElement>(`.${map.main}`).forEach((e) => {
      const optionsList = e.querySelector<HTMLElement>(`.${map.optionsList}`);
      // Malformed select without an options list: skip it instead of letting
      // one bad element break closing for the whole page.
      if (!optionsList) return;
      optionsList.hidden = true;
      optionsList.classList.remove(map.dropUp);
      e.setAttribute("aria-expanded", "false");
    });
  }

  private initGlobalListener(map: SelectorMap) {
    document.addEventListener(
      "click",
      (event) => {
        const target = event.target as Node;
        const isInsideAny = [...document.querySelectorAll(`.${map.main}`)].some(
          (el) => el.contains(target),
        );

        if (!isInsideAny) Select.closeAll(map);
      },
      { signal: this.globalAbortController.signal },
    );
  }
}
