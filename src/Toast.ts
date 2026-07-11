export type ToastType =
  | "default"
  | "danger"
  | "info"
  | "success"
  | "primary"
  | "warning";

export type ToastPosition =
  | "top-right"
  | "top-left"
  | "bottom-right"
  | "bottom-left"
  | "top-center"
  | "bottom-center";

export interface ToastOptions {
  /** Color/role variant. Default `'default'` (neutral gray). */
  type?: ToastType;
  /** Auto-dismiss delay in ms. `false` = sticky and shows a timestamp. Default `4000`. */
  duration?: number | false;
  /** When `true`, `message` is parsed as HTML. Default `false` → `textContent` (XSS-safe). */
  html?: boolean;
  /** Render the close button. Default `true`. */
  closable?: boolean;
  /** Show a creation timestamp. Defaults to `true` for sticky toasts (`duration: false`), `false` otherwise. */
  timestamp?: boolean;
  /** Stable id for de-duplication/updates. Re-showing the same id updates in place. */
  id?: string;
}

export interface ToastManagerConfig {
  /** Stack corner/edge. Default `'top-right'`. */
  position?: ToastPosition;
  /** Cap the number of live toasts; oldest are dismissed first. `0` = unlimited. */
  maxVisible?: number;
  /**
   * Default lifetime in ms applied to every toast that doesn't pass its own
   * `duration`. `false` = sticky by default. Default `4000`.
   */
  duration?: number | false;
  /** Container host. Parity with other components' `InitOptions.root`. Default `document.body`. */
  root?: HTMLElement;
}

interface ToastEntry {
  el: HTMLElement;
  timer: number | null;
  /** Lifetime to (re)start the timer with — e.g. when hover/focus releases. */
  duration: number | false;
}

const CLASS = {
  container: "UItoast-container",
  toast: "UItoast",
  show: "UItoast--show",
  hide: "UItoast--hide",
  header: "UItoast__header",
  content: "UItoast__content",
  time: "UItoast__time",
  close: "UItoast__close",
};

// Map each type to the shared color-modifier class (same names as every other
// component). `default` carries no modifier — the base gray vars apply.
const TYPE_CLASS: Record<ToastType, string> = {
  default: "",
  danger: "danger",
  info: "info",
  success: "success",
  primary: "primary",
  warning: "warning",
};

/**
 * Imperative toast manager-emitter.
 *
 * Unlike the DOM-scanning components (Button, SpinBox, …) a toast has no markup
 * to scan — it is created on demand. So this keeps the namespace conventions
 * (`getToastManager`, `destroy()`, `--c-*` tokens, AbortController-scoped
 * listeners) but drops `scan()`/`observe()`. The stacking container is created
 * lazily on the first `show()` and torn down when the last toast leaves.
 *
 * Each toast bubbles `ui-toast-show` / `ui-toast-dismiss` CustomEvents
 * (`detail: { id }`) so consumers can react without polling.
 *
 * ```js
 * const toast = new Toast({ position: "bottom-right", duration: 5000 });
 * const id = toast.show("Upload finished", { type: "success" });
 * toast.show("Upload verified", { id }); // same id → updates in place
 * toast.danger("Save failed", { duration: false }); // sticky
 * ```
 *
 * Full contract (every option, the toast's own markup): `llms.txt` at the
 * package root.
 */
export class Toast {
  private position: ToastPosition;
  private maxVisible: number;
  private duration: number | false;
  private rootOption: HTMLElement | null;
  private container: HTMLElement | null = null;
  private toasts = new Map<string, ToastEntry>();
  private abortController = new AbortController();
  private counter = 0;

  constructor(config: ToastManagerConfig = {}) {
    this.position = config.position ?? "top-right";
    this.maxVisible = config.maxVisible ?? 0;
    this.duration = config.duration ?? 4000;
    this.rootOption = config.root ?? null;
  }

  /** Lazily create (or re-create after `destroy()`) the stacking container. */
  private ensureContainer(): HTMLElement {
    if (this.container?.isConnected) return this.container;
    const root = this.rootOption ?? document.body;
    const el = document.createElement("div");
    el.className = `${CLASS.container} ${CLASS.container}--${this.position}`;
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Notifications");
    root.appendChild(el);
    this.container = el;
    return el;
  }

  /**
   * Show a toast and return its id. Passing an existing `id` (or re-using one
   * from a previous call) updates that toast in place and restarts its timer
   * instead of stacking a duplicate.
   */
  public show(message: string, options: ToastOptions = {}): string {
    const {
      type = "default",
      duration = this.duration,
      html = false,
      closable = true,
      timestamp,
      id,
    } = options;

    // Sticky toasts carry a timestamp by default; timed ones don't. Either way
    // an explicit `timestamp` wins.
    const showTime = timestamp ?? duration === false;

    // No timer and no close button = a toast the user cannot get rid of. It's a
    // legitimate thing to want (a blocking notice the app retires itself via
    // `dismiss(id)`), so this warns rather than overrides — but it's a mistake
    // often enough to be worth saying out loud.
    if (duration === false && !closable) {
      console.warn(
        "UIToast: { duration: false, closable: false } — no timer and no close button, so this toast can only be removed with dismiss(id) or clear().",
      );
    }

    const toastId = id ?? `toast-${++this.counter}`;

    const existing = this.toasts.get(toastId);
    if (existing) {
      this.render(existing.el, message, {
        type,
        html,
        closable,
        timestamp: showTime,
      });
      // Re-trigger the enter transition so an update reads as a fresh ping.
      existing.el.classList.remove(CLASS.show);
      void existing.el.offsetWidth;
      existing.el.classList.add(CLASS.show);
      existing.duration = duration;
      this.resetTimer(toastId);
      return toastId;
    }

    const container = this.ensureContainer();
    const el = document.createElement("div");
    el.dataset.toastId = toastId;
    this.render(el, message, {
      type,
      html,
      closable,
      timestamp: showTime,
    });
    container.appendChild(el);
    this.toasts.set(toastId, { el, timer: null, duration });
    this.bindHoverPause(el, toastId);

    // Next frame so the base (hidden) styles apply before `--show` transitions.
    requestAnimationFrame(() => el.classList.add(CLASS.show));

    this.resetTimer(toastId);
    this.enforceMaxVisible();

    el.dispatchEvent(
      new CustomEvent("ui-toast-show", {
        detail: { id: toastId },
        bubbles: true,
      }),
    );

    return toastId;
  }

  public success(message: string, options?: ToastOptions): string {
    return this.show(message, { ...options, type: "success" });
  }

  public danger(message: string, options?: ToastOptions): string {
    return this.show(message, { ...options, type: "danger" });
  }

  public info(message: string, options?: ToastOptions): string {
    return this.show(message, { ...options, type: "info" });
  }

  public warning(message: string, options?: ToastOptions): string {
    return this.show(message, { ...options, type: "warning" });
  }

  public primary(message: string, options?: ToastOptions): string {
    return this.show(message, { ...options, type: "primary" });
  }

  /** Animate a toast out and remove it. No-op for an unknown id. */
  public dismiss(id: string): void {
    const entry = this.toasts.get(id);
    if (!entry) return;
    // Delete synchronously so maxVisible accounting stays correct while the
    // exit transition plays out.
    this.toasts.delete(id);
    if (entry.timer !== null) clearTimeout(entry.timer);

    const { el } = entry;
    el.dispatchEvent(
      new CustomEvent("ui-toast-dismiss", { detail: { id }, bubbles: true }),
    );

    el.classList.remove(CLASS.show);
    el.classList.add(CLASS.hide);

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.remove();
      this.cleanupContainer();
    };
    el.addEventListener("transitionend", finish, { once: true });
    // Fallback when no transition runs (reduced motion, display:none, etc.).
    window.setTimeout(finish, 400);
  }

  /** Dismiss every live toast. */
  public clear(): void {
    [...this.toasts.keys()].forEach((id) => this.dismiss(id));
  }

  /**
   * Tear everything down: abort the close-button listeners, clear timers,
   * remove every toast node and the container immediately (no exit animation),
   * and arm a fresh AbortController so the manager is reusable afterwards.
   */
  public destroy(): void {
    this.toasts.forEach((entry) => {
      if (entry.timer !== null) clearTimeout(entry.timer);
      entry.el.remove();
    });
    this.toasts.clear();
    this.abortController.abort();
    this.container?.remove();
    this.container = null;
    this.abortController = new AbortController();
  }

  /** Build (or rebuild on update) a toast's inner content and close button. */
  private render(
    el: HTMLElement,
    message: string,
    {
      type,
      html,
      closable,
      timestamp,
    }: Required<Pick<ToastOptions, "type" | "html" | "closable" | "timestamp">>,
  ): void {
    const modifier = TYPE_CLASS[type];
    el.className = modifier ? `${CLASS.toast} ${modifier}` : CLASS.toast;
    // Tie the live semantics to the type so the container needs no aria-live:
    // urgent types interrupt (assertive), the rest announce politely.
    if (type === "danger" || type === "warning") {
      el.setAttribute("role", "alert"); // implicit aria-live="assertive"
    } else {
      el.setAttribute("role", "status"); // implicit aria-live="polite"
    }
    el.innerHTML = "";

    // Row 1 — the chrome: timestamp on the left, close button on the right. It
    // exists only if it would hold something, so a bare toast stays a single row.
    if (timestamp || closable) {
      const header = document.createElement("div");
      header.className = CLASS.header;

      if (timestamp) {
        const now = new Date();
        const time = document.createElement("time");
        time.className = CLASS.time;
        time.dateTime = now.toISOString();
        time.textContent = now.toLocaleTimeString();
        header.appendChild(time);
      }

      if (closable) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = CLASS.close;
        btn.setAttribute("aria-label", "Close");
        btn.innerHTML = "&times;";
        btn.addEventListener("click", () => this.dismiss(el.dataset.toastId!), {
          signal: this.abortController.signal,
        });
        header.appendChild(btn);
      }

      el.appendChild(header);
    }

    // Row 2 — the message, on its own line with the full width to wrap into.
    const content = document.createElement("div");
    content.className = CLASS.content;
    if (html) content.innerHTML = message;
    else content.textContent = message;
    el.appendChild(content);
  }

  /** (Re)start a toast's auto-dismiss timer from its stored `duration`;
   * `false`/non-positive = sticky (no timer). */
  private resetTimer(id: string): void {
    const entry = this.toasts.get(id);
    if (!entry) return;
    if (entry.timer !== null) {
      clearTimeout(entry.timer);
      entry.timer = null;
    }
    if (entry.duration !== false && entry.duration > 0) {
      entry.timer = window.setTimeout(() => this.dismiss(id), entry.duration);
    }
  }

  /** Pause the auto-dismiss timer while the pointer/focus is on the toast, and
   * restart it (from the full duration) once it leaves. */
  private bindHoverPause(el: HTMLElement, id: string): void {
    const signal = this.abortController.signal;
    const pause = () => {
      const entry = this.toasts.get(id);
      if (!entry || entry.timer === null) return;
      clearTimeout(entry.timer);
      entry.timer = null;
    };
    const resume = () => this.resetTimer(id);
    el.addEventListener("mouseenter", pause, { signal });
    el.addEventListener("mouseleave", resume, { signal });
    el.addEventListener("focusin", pause, { signal });
    el.addEventListener("focusout", resume, { signal });
  }

  /** Drop the oldest toasts until the live count is within `maxVisible`. */
  private enforceMaxVisible(): void {
    if (this.maxVisible <= 0) return;
    while (this.toasts.size > this.maxVisible) {
      const oldest = this.toasts.keys().next().value;
      if (oldest === undefined) break;
      this.dismiss(oldest);
    }
  }

  /** Remove the container once the last toast has left. */
  private cleanupContainer(): void {
    if (
      this.container &&
      this.toasts.size === 0 &&
      this.container.childElementCount === 0
    ) {
      this.container.remove();
      this.container = null;
    }
  }
}
