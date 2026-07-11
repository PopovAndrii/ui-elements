import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Nav } from "../src/Nav";

describe("Nav", () => {
  let nav: Nav;

  const markup = `
    <main id="page">
      <a href="#x" id="outside">Elsewhere on the page</a>
    </main>
    <nav class="UInav" id="n1">
      <a class="UInav__logo" href="/">Logo</a>
      <div class="UInav__panel">
        <ul class="UInav__start">
          <li><a class="UInav__link" id="link1" href="/a">A</a></li>
          <li><a class="UInav__link" id="link2" href="/b">B</a></li>
        </ul>
        <div class="UInav__end">
          <a class="UInav__link" id="link3" href="/login">Log in</a>
        </div>
      </div>
      <div class="UInav__pinned">
        <button class="UIb" id="pin" type="button">Pinned</button>
      </div>
      <button class="UInav__toggle" id="toggle"><span class="UInav__burger"></span></button>
    </nav>
  `;

  const el = <T extends HTMLElement>(id: string) =>
    document.querySelector<T>(`#${id}`)!;
  const n1 = () => el("n1");
  const toggle = () => el<HTMLButtonElement>("toggle");
  const backdrop = () => n1().querySelector<HTMLElement>(".UInav__backdrop")!;

  beforeEach(() => {
    document.body.innerHTML = markup;
    nav = new Nav();
  });

  // The bar reads `scrollY` inside a rAF, so a test has to hand it a position
  // and then let that frame run before it looks at the class.
  const scrollTo = async (y: number) => {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    window.dispatchEvent(new Event("scroll"));
    await new Promise(requestAnimationFrame);
  };

  afterEach(async () => {
    nav.dispose();
    await scrollTo(0); // the next Nav starts its `lastY` from the top of the page
    document.body.innerHTML = "";
    // The scroll lock writes to body.style, which innerHTML does not reset —
    // without this a restored `overflow` leaks into the next test.
    document.body.removeAttribute("style");
  });

  it("binds the nav and supplies a backdrop", () => {
    expect(n1().dataset.uinavBound).toBe("1");
    expect(backdrop()).toBeTruthy();
    expect(backdrop().dataset.uinavAuto).toBe("1");
  });

  it("wires the toggle to the panel it controls", () => {
    const panel = n1().querySelector<HTMLElement>(".UInav__panel")!;
    expect(panel.id).toBeTruthy();
    expect(toggle().getAttribute("aria-controls")).toBe(panel.id);
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(toggle().getAttribute("aria-label")).toBe("Menu");
    expect(toggle().type).toBe("button");
  });

  describe("open/close", () => {
    it("the toggle opens and closes, announcing state", () => {
      toggle().click();
      expect(n1().classList.contains("UInav--open")).toBe(true);
      expect(toggle().getAttribute("aria-expanded")).toBe("true");
      expect(nav.isOpen(n1())).toBe(true);

      toggle().click();
      expect(n1().classList.contains("UInav--open")).toBe(false);
      expect(toggle().getAttribute("aria-expanded")).toBe("false");
    });

    it("emits ui-nav-open / ui-nav-close", () => {
      const opened = vi.fn();
      const closed = vi.fn();
      n1().addEventListener("ui-nav-open", opened);
      n1().addEventListener("ui-nav-close", closed);

      toggle().click();
      expect(opened).toHaveBeenCalledTimes(1);
      expect(opened.mock.calls[0][0].detail.id).toBe("n1");

      toggle().click();
      expect(closed).toHaveBeenCalledTimes(1);
    });

    it("a click on the backdrop closes", () => {
      nav.open(n1());
      backdrop().click();
      expect(nav.isOpen(n1())).toBe(false);
    });

    it("Escape closes", () => {
      nav.open(n1());
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      expect(nav.isOpen(n1())).toBe(false);
    });

    it("following a link in the drawer closes it", () => {
      nav.open(n1());
      el("link1").click();
      expect(nav.isOpen(n1())).toBe(false);
    });

    it("closeOnNavigate: false leaves the drawer open on a link click", () => {
      nav.dispose();
      nav = new Nav({}, false, { closeOnNavigate: false });

      nav.open(n1());
      el("link1").click();
      expect(nav.isOpen(n1())).toBe(true);
    });

    it("moves focus into the drawer, and back to the toggle on close", () => {
      toggle().focus();
      nav.open(n1());
      expect(document.activeElement).toBe(el("link1"));

      nav.close(n1());
      expect(document.activeElement).toBe(toggle());
    });
  });

  // `--auto-hide` is opt-in: a bar without the class must never move, whatever
  // the page does under it.
  describe("auto-hide", () => {
    const isHidden = () => n1().classList.contains("UInav--hidden");

    it("hides on the way down and comes back on the way up", async () => {
      n1().classList.add("UInav--auto-hide");

      await scrollTo(400);
      expect(isHidden()).toBe(true);

      await scrollTo(300);
      expect(isHidden()).toBe(false);
    });

    it("sits still for scroll below the jitter threshold", async () => {
      n1().classList.add("UInav--auto-hide");

      await scrollTo(4); // momentum, not a decision to go down
      expect(isHidden()).toBe(false);
    });

    it("leaves a bar without the class alone", async () => {
      await scrollTo(400);
      expect(isHidden()).toBe(false);
    });
  });

  // The drawer is modal: while it is open the page behind it must be frozen and
  // unreachable, and every bit of that has to come back off on close.
  describe("modality", () => {
    it("locks body scroll while open and restores it", () => {
      document.body.style.overflow = "auto";

      nav.open(n1());
      expect(document.body.style.overflow).toBe("hidden");

      nav.close(n1());
      expect(document.body.style.overflow).toBe("auto");
    });

    // The scrollbar gutter is paid back on top of the page's own padding. Write
    // over it and the bar shifts sideways the moment the drawer opens.
    it("keeps the page's own inline padding under the scroll lock", () => {
      document.body.style.paddingInlineEnd = "12px";

      nav.open(n1());
      expect(
        parseFloat(document.body.style.paddingInlineEnd),
      ).toBeGreaterThanOrEqual(12);

      nav.close(n1());
      expect(document.body.style.paddingInlineEnd).toBe("12px");
    });

    it("never hides an auto-hide bar out from under an open drawer", async () => {
      n1().classList.add("UInav--auto-hide");
      nav.open(n1());

      await scrollTo(400);
      expect(n1().classList.contains("UInav--hidden")).toBe(false);
    });

    it("inerts the rest of the page while open", () => {
      nav.open(n1());
      expect(el("page").hasAttribute("inert")).toBe(true);
      expect(n1().hasAttribute("inert")).toBe(false);

      nav.close(n1());
      expect(el("page").hasAttribute("inert")).toBe(false);
    });

    it("leaves toasts reachable — they outrank the drawer", () => {
      const toasts = document.createElement("div");
      toasts.className = "UItoast-container";
      document.body.appendChild(toasts);

      nav.open(n1());
      expect(toasts.hasAttribute("inert")).toBe(false);
    });

    it("does not steal an author's own inert on close", () => {
      el("page").setAttribute("inert", "");

      nav.open(n1());
      nav.close(n1());

      expect(el("page").hasAttribute("inert")).toBe(true);
    });

    it("traps Tab inside the bar, so the close button stays reachable", () => {
      nav.open(n1());

      // The pinned button and the toggle live outside the panel; the trap has to
      // span the whole bar or they'd be stranded.
      const focusables = Array.from(
        n1().querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );
      const last = focusables[focusables.length - 1];
      expect(last).toBe(toggle());

      last.focus();
      const ev = new KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        cancelable: true,
      });
      document.dispatchEvent(ev);

      expect(ev.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(
        n1().querySelector<HTMLElement>(".UInav__logo"),
      );
    });
  });

  describe("lifecycle", () => {
    it("destroy() unbinds, drops the backdrop it made, and un-freezes the page", () => {
      nav.open(n1());
      nav.destroy();

      expect(n1().dataset.uinavBound).toBeUndefined();
      expect(n1().querySelector(".UInav__backdrop")).toBeNull();
      expect(document.body.style.overflow).toBe("");
      expect(el("page").hasAttribute("inert")).toBe(false);

      nav.scan();
      expect(n1().dataset.uinavBound).toBe("1");
      expect(n1().querySelector(".UInav__backdrop")).toBeTruthy();
    });

    it("keeps an author-supplied backdrop through destroy()", () => {
      nav.destroy();
      const mine = document.createElement("div");
      mine.className = "UInav__backdrop";
      n1().appendChild(mine);
      nav.scan();

      nav.destroy();
      expect(n1().querySelector(".UInav__backdrop")).toBe(mine);
    });

    it("scan() twice does not double-bind the toggle", () => {
      const opened = vi.fn();
      n1().addEventListener("ui-nav-open", opened);

      nav.scan();
      toggle().click();

      expect(opened).toHaveBeenCalledTimes(1);
    });
  });
});
