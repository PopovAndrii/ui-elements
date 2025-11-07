interface SelectorMap {
  main: string;
  btn: string;
  input: string;
}

export class ButtonGroup {
  private selectors: SelectorMap;
  private groups: NodeListOf<HTMLElement>;

  constructor(selectors: Partial<SelectorMap> = {}) {
    const defaultSelectors: SelectorMap = {
      main: "UIbg",
      btn: "UIbg-btn",
      input: "UIbg-input",
    };

    this.selectors = { ...defaultSelectors, ...selectors };
    this.groups = document.querySelectorAll<HTMLElement>(
      `.${this.selectors.main}`,
    );

    this.#event();
  }

  #event() {
    this.groups.forEach((group) => {
      // labals
      const btns = group.querySelectorAll<HTMLButtonElement>(
        `.${this.selectors.btn}`,
      );

      btns.forEach((btn) => {
        btn.addEventListener("click", () => {
          btns.forEach((b) => {
            b.setAttribute("aria-checked", "false");
            b.setAttribute("tabindex", "-1");
          });
          btn.setAttribute("aria-checked", "true");
          btn.setAttribute("tabindex", "0");
          btn.focus();
        });

        btn.addEventListener("keydown", (e) => {
          let index = Array.from(btns).indexOf(btn);
          if (e.key === "ArrowRight") index++;
          if (e.key === "ArrowLeft") index--;

          // 🔧 сначала нормализуем индекс
          if (index < 0) index = btns.length - 1;
          if (index >= btns.length) index = 0;

          // обработка Enter
          if (e.key === "Enter") {
            const input = inputs[index];
            if (input && !input.disabled) {
              inputs.forEach((inp) => {
                inp.checked = false;
                inp.removeAttribute("checked");
              });
              input.checked = true;
              input.setAttribute("checked", "");

              // сгенерировать кастомное событие
              input.dispatchEvent(
                new CustomEvent("ui-button-group-change", {
                  detail: { id: input.id, value: input.value },
                  bubbles: true,
                }),
              );
            }

            // предотвратить фокус-переход стрелок
            e.preventDefault();
            return;
          }

          const next = btns[index];
          if (!next) return; // страховка

          btns.forEach((b) => b.setAttribute("tabindex", "-1"));
          next.setAttribute("tabindex", "0");
          next.focus();
        });
      });

      // inputs
      const inputs = group.querySelectorAll<HTMLInputElement>(
        `.${this.selectors.input}`,
      );

      // init
      inputs.forEach((input, index) => {
        const label = btns[index];
        if (!label) return;

        // input no focus
        input.tabIndex = -1;

        label.setAttribute("role", "radio");
        label.setAttribute("aria-checked", String(input.checked));
        label.setAttribute("tabindex", input.checked ? "0" : "-1");

        if (input.disabled) {
          label.setAttribute("aria-disabled", "true");
        } else {
          label.removeAttribute("aria-disabled");
        }

        input.addEventListener("click", () => {
          inputs.forEach((input) => {
            input.checked = false;
            input.removeAttribute("checked");
          });

          inputs[index].checked = true;
          inputs[index].setAttribute("checked", "");

          input.dispatchEvent(
            new CustomEvent("ui-button-group-change", {
              detail: { id: input.id, value: input.value },
              bubbles: true,
            }),
          );
        });

        input.addEventListener("ui-button-group-change", (ev) => {
          console.log("detail:", (ev as CustomEvent).detail);
        });
      });

      //If no element is checked — set tabindex=0 on first element
      const firstEnabled = Array.from(inputs).find(
        (i) => !i.checked && !i.disabled,
      );
      if (firstEnabled) {
        const label = group.querySelector<HTMLLabelElement>(
          `label[for="${firstEnabled.id}"]`,
        );
        if (label) label.setAttribute("tabindex", "0");
      }
    });
  }
}
