// interface of a component that can be destroyed
interface DestroyableComponent {
  destroy(): void;
}

interface SelectorMap {
  btnDestroySelector: string;
  btnInitSelector: string;
}

export class ComponentManager<T extends DestroyableComponent> {
  private instance: T | undefined;
  private ComponentClass: new (options: object) => T;
  private containerSelector: string;
  private options: object;
  private selectors: Partial<SelectorMap> = {};
  // Tears down the previous button listeners before each re-bind so repeated
  // init/destroy cycles don't stack handlers (one click → N initializeDemo()).
  private bindAbort: AbortController | undefined;

  private includeFunction: (
    selector: string,
    filename: string,
  ) => Promise<void>;

  constructor(
    containerSelector: string,
    ComponentClass: new (options: object) => T,
    options: object,
    includeFn: (selector: string, filename: string) => Promise<void>,
    btnSelectors: Partial<SelectorMap> = {},
  ) {
    this.containerSelector = containerSelector;
    this.ComponentClass = ComponentClass;
    this.options = options;
    this.includeFunction = includeFn;

    this.selectors = btnSelectors;
  }

  // This method starts the process: loading the HTML, creating the component, and binding the buttons.
  public async initializeDemo(): Promise<void> {
    // 1. Load HTML dynamicaly (function include - passd as an argument)
    await this.includeFunction(
      this.containerSelector,
      `${this.containerSelector.replace("#", "")}.html`,
    );

    // 2. Create an instance of the component (using the generic class T)
    if (this.instance) this.instance.destroy();
    this.instance = new this.ComponentClass(this.options);

    // 3. We look for buttons inside the container (they are now guaranteed to be in the DOM) and bind events
    this.bindEvents();

    console.log(
      `Manager: ${this.containerSelector} initialized, event connected.`,
    );

    this.updateButtons(false, true);
  }

  public getInstance(): T | undefined {
    return this.instance;
  }

  private bindEvents(): void {
    // Drop any listeners bound on a previous cycle, then bind fresh ones.
    this.bindAbort?.abort();
    this.bindAbort = new AbortController();
    const signal = this.bindAbort.signal;

    // We look for buttons (assuming they are inside the loaded HTML)
    const destroyBtn = document.querySelector<HTMLButtonElement>(
      `${this.selectors.btnDestroySelector}`,
    );

    const initBtn = document.querySelector<HTMLButtonElement>(
      `${this.selectors.btnInitSelector}`,
    );

    if (destroyBtn) {
      destroyBtn.addEventListener("click", () => this.destroyComponent(), {
        signal,
      });
    }

    if (initBtn) {
      initBtn.addEventListener("click", () => this.initializeDemo(), {
        signal,
      }); // Calling initializeDemo again
    }
  }

  private destroyComponent(): void {
    if (this.instance) {
      this.instance.destroy();
      this.instance = undefined;
      console.log("Manager: Component destroyed.");
      this.updateButtons(true, false);
    }
  }

  private updateButtons(destroyDisabled: boolean, initDisabled: boolean): void {
    const destroyBtn = document.querySelector<HTMLButtonElement>(
      this.selectors.btnDestroySelector!,
    );
    const initBtn = document.querySelector<HTMLButtonElement>(
      this.selectors.btnInitSelector!,
    );

    if (destroyBtn) destroyBtn.disabled = destroyDisabled;

    if (initBtn) initBtn.disabled = initDisabled;
  }
}
