interface SelectorMap {
  main: string;
  panel: string;
  toggle: string;
  backdrop: string;
  pinned: string;
  open: string;
  autoHide: string;
  hidden: string;
}

interface InitOptions {
  /** Limit scanning to this subtree instead of the whole document. */
  root?: Document | HTMLElement;
  /** Auto re-scan on DOM changes inside the root (debounced MutationObserver). */
  observe?: boolean;
  /** Close the drawer when a link inside the panel is clicked (default `true`). */
  closeOnNavigate?: boolean;
}

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/** Fallback when `--n-bp` can't be read (no stylesheet loaded, jsdom). Keep in
 * step with `$bp-nav` in `_var.scss`. */
const BP_FALLBACK = "576px";

/** Scroll that counts as a change of direction. Below this the bar sits still:
 * a few pixels of momentum, rubber-band or a focus jump are not a decision to
 * go the other way, and a bar that answers them flickers. */
const AUTO_HIDE_DELTA = 6;

/**
 * Responsive navigation bar. Above `$bp-nav` it is a plain flex row; below it,
 * `.UInav__panel` becomes an off-canvas drawer driven by `.UInav__toggle`.
 *
 * The drawer is modal, and being modal is most of the work: while it is open the
 * page behind it is `inert`, the body cannot scroll, Escape closes, and Tab is
 * trapped. The trap covers the whole `.UInav` rather than just the panel —
 * the close button and the pinned controls live on the bar, *outside* the
 * panel, and trapping them out of reach would strand the user in the drawer.
 *
 * ⚠️ DOM-driven: this class renders nothing — it scans for `.UInav` markup you
 * wrote and binds it. The class names are the binding hooks, so TypeScript
 * cannot validate them.
 *
 * ```html
 * <nav class="UInav UInav--sticky" aria-label="Main">
 *   <a class="UInav__logo" href="/">◈ Acme</a>
 *   <div class="UInav__panel">          <!-- this element BECOMES the drawer -->
 *     <ul class="UInav__start">
 *       <li><a class="UInav__link" href="/docs">Docs</a></li>
 *     </ul>
 *     <div class="UInav__end">…</div>
 *   </div>
 *   <div class="UInav__pinned">…</div>  <!-- stays on the bar, drawer open or not -->
 *   <button class="UInav__toggle" type="button"><span class="UInav__burger"></span></button>
 * </nav>
 * ```
 *
 * "Pinned" is a *place in the DOM* (outside the panel), not a class you add.
 * `UInav--open` / `UInav--hidden` are written by the manager — never by hand.
 * The backdrop, the toggle's aria wiring and the panel's `id` are generated.
 *
 * Full contract: `llms.txt` at the package root.
 */
export class Nav {
  private selectors: SelectorMap;
  private navs: HTMLElement[] = [];
  private abortController = new AbortController();
  private globalAbortController = new AbortController();
  private debug: boolean;
  private root: Document | HTMLElement;
  private observer: MutationObserver | null = null;
  private rescanTimer: number | null = null;
  private closeOnNavigate: boolean;

  private openEl: HTMLElement | null = null;
  private inerted: HTMLElement[] = [];
  private scrollLock: { overflow: string; paddingInlineEnd: string } | null =
    null;
  private mql: MediaQueryList | null = null;
  private bpPx: number | null = null;
  private lastY = 0;
  private scrollQueued = false;

  constructor(
    selectors: Partial<SelectorMap> = {},
    debug = false,
    options: InitOptions = {},
  ) {
    this.debug = debug;
    this.root = options.root ?? document;
    this.closeOnNavigate = options.closeOnNavigate ?? true;

    const defaultSelectors: SelectorMap = {
      main: "UInav",
      panel: "UInav__panel",
      toggle: "UInav__toggle",
      backdrop: "UInav__backdrop",
      pinned: "UInav__pinned",
      open: "UInav--open",
      autoHide: "UInav--auto-hide",
      hidden: "UInav--hidden",
    };

    this.selectors = { ...defaultSelectors, ...selectors };

    this.scan();
    this.initGlobalListeners();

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

  /**
   * Escape + the Tab trap, and the breakpoint watch. These are scoped to the
   * manager's lifetime (not to a scan), so `destroy()` + `scan()` rebind cycles
   * leave them alone — same split Select draws between its two controllers.
   */
  private initGlobalListeners(): void {
    const signal = this.globalAbortController.signal;

    document.addEventListener("keydown", this.onKeydown, { signal });

    this.lastY = Math.max(0, window.scrollY);
    window.addEventListener("scroll", this.onScroll, { passive: true, signal });

    // Crossing up into bar layout has to close the drawer: above the breakpoint
    // the toggle is `display: none`, so a drawer left open would be a scrim and
    // a scroll lock with no visible way out.
    window.addEventListener(
      "resize",
      () => {
        if (!this.openEl) return;
        if (this.isBarLayout()) this.close(this.openEl);
        else this.syncTop(this.openEl);
      },
      { signal },
    );
  }

  /**
   * Take the breakpoint from the stylesheet's own `--n-bp`, so the number lives
   * in exactly one place (`$bp-nav`) instead of being copied into TS and quietly
   * drifting out of step with the media queries it is supposed to mirror.
   */
  private initMedia(nav: HTMLElement): void {
    if (this.bpPx !== null) return;

    const raw = getComputedStyle(nav).getPropertyValue("--n-bp").trim();
    if (!raw && this.debug) {
      console.warn(
        `UInav: --n-bp is unreadable (is style.css loaded?); falling back to ${BP_FALLBACK}.`,
      );
    }
    const value = raw || BP_FALLBACK;
    this.bpPx = parseFloat(value) || parseFloat(BP_FALLBACK);

    // matchMedia is the accurate reading (it honours zoom and the same units the
    // media query does), but it is missing in jsdom and other non-browser hosts.
    // The width comparison below is the fallback, and it is only ever consulted
    // on resize — never in a hot path.
    if (typeof window.matchMedia === "function") {
      this.mql = window.matchMedia(`(min-width: ${value})`);
    }
  }

  /** Is the nav currently laid out as a bar (no burger) rather than a drawer? */
  private isBarLayout(): boolean {
    if (this.mql) return this.mql.matches;
    return window.innerWidth >= (this.bpPx ?? parseFloat(BP_FALLBACK));
  }

  private panelOf(nav: HTMLElement): HTMLElement | null {
    return nav.querySelector<HTMLElement>(`.${this.selectors.panel}`);
  }

  private toggleOf(nav: HTMLElement): HTMLElement | null {
    return nav.querySelector<HTMLElement>(`.${this.selectors.toggle}`);
  }

  /**
   * The drawer hangs off the bar's *current* bottom edge, not off a hard-coded
   * height: a sticky bar sits at the top of the viewport, a static one may be
   * scrolled halfway out of it, and the drawer has to meet it either way. The
   * scroll lock freezes the page while it is open, so this stays true.
   */
  private syncTop(nav: HTMLElement): void {
    const bottom = Math.max(0, nav.getBoundingClientRect().bottom);
    nav.style.setProperty("--n-top", `${bottom}px`);
  }

  /** Create the backdrop if the author didn't write one. Ours is marked so
   * `destroy()` removes only what it added. */
  private ensureBackdrop(nav: HTMLElement): HTMLElement {
    const existing = nav.querySelector<HTMLElement>(
      `.${this.selectors.backdrop}`,
    );
    if (existing) return existing;

    const el = document.createElement("div");
    el.className = this.selectors.backdrop;
    el.dataset.uinavAuto = "1";
    nav.appendChild(el);
    return el;
  }

  /**
   * Wire up the accessibility contract the drawer needs and the author should
   * not have to remember: the toggle is a real button that announces its state
   * and what it controls, and a non-`<nav>` host still reads as navigation.
   */
  private ensureA11y(nav: HTMLElement): void {
    if (nav.tagName !== "NAV" && !nav.hasAttribute("role")) {
      nav.setAttribute("role", "navigation");
    }

    const panel = this.panelOf(nav);
    const toggle = this.toggleOf(nav);
    if (!panel || !toggle) {
      if (this.debug) {
        console.warn(
          `UInav: markup needs a .${this.selectors.panel} and a .${this.selectors.toggle}.`,
          nav,
        );
      }
      return;
    }

    if (!panel.id) {
      panel.id = `ui-nav-panel-${++Nav.uid}`;
    }
    if (toggle.tagName === "BUTTON") {
      (toggle as HTMLButtonElement).type = "button";
    }
    toggle.setAttribute("aria-controls", panel.id);
    toggle.setAttribute(
      "aria-expanded",
      String(nav.classList.contains(this.selectors.open)),
    );
    if (!toggle.hasAttribute("aria-label") && !toggle.textContent?.trim()) {
      toggle.setAttribute("aria-label", "Menu");
    }
  }

  private static uid = 0;

  /** Bind every not-yet-bound `.UInav`. Safe to call repeatedly (SPA re-render). */
  public scan(): void {
    this.navs = Array.from(
      this.root.querySelectorAll<HTMLElement>(`.${this.selectors.main}`),
    );
    const signal = this.abortController.signal;

    this.navs.forEach((nav) => {
      const backdrop = this.ensureBackdrop(nav);
      this.ensureA11y(nav);
      this.initMedia(nav);

      if (nav.dataset.uinavBound) return; // already bound → skip (no double-bind)
      nav.dataset.uinavBound = "1";

      this.toggleOf(nav)?.addEventListener("click", () => this.toggle(nav), {
        signal,
      });

      backdrop.addEventListener("click", () => this.close(nav), { signal });

      // Following a link inside the drawer should dismiss it. Without this a
      // same-page (hash / SPA) navigation leaves the drawer covering the very
      // view it just navigated to.
      if (this.closeOnNavigate) {
        this.panelOf(nav)?.addEventListener(
          "click",
          (ev) => {
            if (this.openEl !== nav) return;
            if ((ev.target as HTMLElement).closest("a[href]")) this.close(nav);
          },
          { signal },
        );
      }
    });
  }

  public isOpen(nav: HTMLElement): boolean {
    return this.openEl === nav;
  }

  public toggle(nav: HTMLElement): void {
    if (this.isOpen(nav)) this.close(nav);
    else this.open(nav);
  }

  public open(nav: HTMLElement): void {
    if (this.openEl === nav) return;
    if (this.openEl) this.close(this.openEl); // one modal drawer at a time

    // An auto-hidden bar has to come back *before* the drawer measures it: the
    // drawer hangs off the bar's real bottom edge, and a bar that is off-screen
    // would hand `syncTop` a negative one.
    nav.classList.remove(this.selectors.hidden);

    this.syncTop(nav);
    nav.classList.add(this.selectors.open);
    this.toggleOf(nav)?.setAttribute("aria-expanded", "true");
    this.openEl = nav;

    this.lockScroll();
    this.setInert(nav);

    // Land the user inside the drawer rather than on the toggle they just left;
    // the toggle is one Shift+Tab away and Escape closes from anywhere.
    this.panelOf(nav)?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    this.emit(nav, "ui-nav-open");
  }

  public close(nav: HTMLElement): void {
    if (this.openEl !== nav) return;

    nav.classList.remove(this.selectors.open);
    const toggle = this.toggleOf(nav);
    toggle?.setAttribute("aria-expanded", "false");
    this.openEl = null;

    this.clearInert();
    this.unlockScroll();

    // Focus must come back out of the drawer before it is hidden — otherwise it
    // lands on <body> and the next Tab restarts at the top of the page.
    if (nav.contains(document.activeElement)) toggle?.focus();

    this.emit(nav, "ui-nav-close");
  }

  private emit(nav: HTMLElement, name: "ui-nav-open" | "ui-nav-close"): void {
    const detail = { id: nav.id };
    if (this.debug) console.info(`Nav CustomEvent: ${name}`, detail);
    nav.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
  }

  private onKeydown = (ev: KeyboardEvent): void => {
    const nav = this.openEl;
    if (!nav) return;

    if (ev.key === "Escape") {
      ev.preventDefault();
      this.close(nav);
      return;
    }

    if (ev.key !== "Tab") return;

    // The trap spans the whole bar, not the panel: the toggle and the pinned
    // controls sit outside the panel and must stay reachable.
    const items = Array.from(nav.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (ev.shiftKey && (active === first || !nav.contains(active))) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && active === last) {
      ev.preventDefault();
      first.focus();
    }
  };

  /**
   * `--auto-hide`: the bar gets out of the reader's way going down the page and
   * comes back on the first scroll up, without them having to travel to the top
   * for it. Only the class moves — the bar stays `sticky`, so nothing below it
   * reflows and the drawer still hangs off its real position.
   *
   * Reading `scrollY` inside rAF is what keeps this off the scroll thread's
   * critical path: the listener itself is passive and does nothing but queue.
   */
  private onScroll = (): void => {
    if (this.scrollQueued) return;
    this.scrollQueued = true;

    requestAnimationFrame(() => {
      this.scrollQueued = false;

      const y = Math.max(0, window.scrollY);
      const delta = y - this.lastY;
      // Under the threshold the reader hasn't turned around; leave `lastY` alone
      // so slow, deliberate scrolling still accumulates into a decision.
      if (Math.abs(delta) < AUTO_HIDE_DELTA) return;
      this.lastY = y;

      this.navs.forEach((nav) => {
        if (!nav.classList.contains(this.selectors.autoHide)) return;
        // Never pull the bar out from under an open drawer: the drawer hangs off
        // it, and the toggle that closes it lives on it.
        if (this.openEl === nav) return;

        // A bar hidden while still in its own place would be hiding nothing and
        // would flicker at the top of the page on every small scroll.
        const clear = y > nav.offsetHeight;
        nav.classList.toggle(this.selectors.hidden, delta > 0 && clear);
      });
    });
  };

  /**
   * Freeze the page behind the drawer. The gutter left by the vanished
   * scrollbar is paid back as padding, so the layout doesn't jump sideways at
   * the moment the drawer opens.
   *
   * The gutter is *added* to the padding the page already has, not written over
   * it: a `body` with its own `padding-inline-end` would otherwise lose it the
   * instant the drawer opens, and everything on the bar — the toggle first of
   * all — would jump sideways. That jump is the very thing this is here to stop.
   */
  private lockScroll(): void {
    if (this.scrollLock) return;
    const body = document.body;
    const root = document.documentElement;

    this.scrollLock = {
      overflow: body.style.overflow,
      paddingInlineEnd: body.style.paddingInlineEnd,
    };

    // The gutter is *measured* — how much wider the page actually got when the
    // scrollbar went away — not derived from `innerWidth - clientWidth`. Both of
    // those are integers, while a scrollbar under zoom or device emulation is
    // not, and the leftover fraction is a visible twitch on the bar.
    const before = root.getBoundingClientRect().width;
    body.style.overflow = "hidden";
    const gutter = root.getBoundingClientRect().width - before;

    if (gutter > 0) {
      const own = parseFloat(getComputedStyle(body).paddingInlineEnd) || 0;
      body.style.paddingInlineEnd = `${own + gutter}px`;
    }
  }

  private unlockScroll(): void {
    if (!this.scrollLock) return;
    document.body.style.overflow = this.scrollLock.overflow;
    document.body.style.paddingInlineEnd = this.scrollLock.paddingInlineEnd;
    this.scrollLock = null;
  }

  /**
   * Make everything that isn't the nav unreachable — to the pointer, to Tab and
   * to a screen reader alike. Walking up from the nav and inerting each level's
   * siblings covers a nav nested inside a `<header>` just as well as one sitting
   * directly in `<body>`.
   *
   * Toasts are exempt: they outrank the drawer visually (z-index 9999) and can
   * arrive while it is open, so inerting them would render a live notification
   * that nobody can dismiss.
   */
  private setInert(nav: HTMLElement): void {
    let node: HTMLElement = nav;

    while (node.parentElement) {
      const parent = node.parentElement;

      for (const sib of Array.from(parent.children)) {
        if (sib === node || !(sib instanceof HTMLElement)) continue;
        if (sib.classList.contains("UItoast-container")) continue;
        if (sib.hasAttribute("inert")) continue; // the author's own inert — not ours to undo

        sib.setAttribute("inert", "");
        this.inerted.push(sib);
      }

      if (parent === document.body) break;
      node = parent;
    }
  }

  private clearInert(): void {
    this.inerted.forEach((el) => el.removeAttribute("inert"));
    this.inerted = [];
  }

  /** Release the scan-scoped listeners and any open-state side effects on the
   * page (scroll lock, inert). The manager stays reusable: call `scan()` again. */
  public destroy(): void {
    this.observer?.disconnect();
    this.observer = null;
    if (this.rescanTimer !== null) {
      clearTimeout(this.rescanTimer);
      this.rescanTimer = null;
    }

    if (this.openEl) this.close(this.openEl);
    // A destroy() mid-open must not leave the page frozen or inert even if the
    // nav node was torn out of the DOM before we got here.
    this.clearInert();
    this.unlockScroll();

    this.abortController.abort();
    this.navs.forEach((nav) => {
      delete nav.dataset.uinavBound;
      nav.classList.remove(this.selectors.hidden);
      nav.style.removeProperty("--n-top");
      const backdrop = nav.querySelector<HTMLElement>(
        `.${this.selectors.backdrop}`,
      );
      if (backdrop?.dataset.uinavAuto) backdrop.remove();
    });
    this.navs = [];

    this.abortController = new AbortController(); // reusable for re-scan
    // NOTE: globalAbortController is intentionally left intact so Escape and the
    // Tab trap survive destroy()+scan() rebind cycles.
  }

  /** Full teardown: destroy() plus the lifetime-scoped keyboard/resize listeners. */
  public dispose(): void {
    this.destroy();
    this.globalAbortController.abort();
    this.mql = null;
    this.bpPx = null;
  }
}
