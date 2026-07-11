import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Button } from "../src/Button";

describe("Button", () => {
  let btnManager: Button;

  const markup = `
    <button class="UIb" id="b1" type="button" data-value="BNB/USDT">Buy</button>
    <button class="UIb" id="b2" type="button" data-value="x" disabled>Off</button>
  `;

  beforeEach(() => {
    document.body.innerHTML = markup;
    btnManager = new Button();
  });

  afterEach(() => {
    btnManager.destroy();
  });

  const b1 = () => document.querySelector<HTMLButtonElement>("#b1")!;
  const b2 = () => document.querySelector<HTMLButtonElement>("#b2")!;

  it("binds buttons", () => {
    expect(b1().dataset.uibBound).toBe("1");
  });

  it("emits ui-button-change carrying data-value on click", () => {
    const handler = vi.fn();
    b1().addEventListener("ui-button-change", handler);

    b1().click();

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("BNB/USDT");
  });

  it("does not emit for a disabled button", () => {
    const handler = vi.fn();
    b2().addEventListener("ui-button-change", handler);

    b2().click();

    expect(handler).not.toHaveBeenCalled();
  });

  it("setValue() updates data-value and label", () => {
    btnManager.setValue(b1(), "ETH/USDT", { label: "Sell" });
    expect(b1().dataset.value).toBe("ETH/USDT");
    expect(b1().textContent).toBe("Sell");
  });

  // The compactness standard: a button that collapses to an icon keeps its
  // icons through a label update, and keeps an accessible name once the label
  // is hidden by CSS.
  describe("label slot", () => {
    const slotMarkup = `
      <button class="UIb collapse" id="s1" type="button" data-value="save">
        <span class="UIb__icon">💾</span><span class="UIb__label">Save changes</span>
      </button>
    `;

    const s1 = () => document.querySelector<HTMLButtonElement>("#s1")!;
    const labelOf = (el: HTMLElement) =>
      el.querySelector<HTMLElement>(".UIb__label")!.textContent;

    beforeEach(() => {
      document.body.innerHTML = slotMarkup;
      btnManager.destroy();
      btnManager.scan();
    });

    it("derives aria-label from the label slot", () => {
      expect(s1().getAttribute("aria-label")).toBe("Save changes");
    });

    it("setValue() writes into the slot and leaves the icon alone", () => {
      btnManager.setValue(s1(), "discard", { label: "Discard" });

      expect(labelOf(s1())).toBe("Discard");
      expect(s1().querySelector(".UIb__icon")?.textContent).toBe("💾");
      expect(s1().getAttribute("aria-label")).toBe("Discard");
    });

    it("never overwrites an author-supplied aria-label", () => {
      document.body.innerHTML = `
        <button class="UIb" id="s2" type="button" aria-label="Written by hand">
          <span class="UIb__label">Save changes</span>
        </button>
      `;
      btnManager.destroy();
      btnManager.scan();

      const s2 = document.querySelector<HTMLElement>("#s2")!;
      expect(s2.getAttribute("aria-label")).toBe("Written by hand");

      btnManager.setValue(s2, "x", { label: "Discard" });
      expect(s2.getAttribute("aria-label")).toBe("Written by hand");
    });
  });

  // Anchor buttons: a real href should navigate (default not prevented),
  // while a placeholder href (`#`/empty) behaves as an in-page button.
  it("does not preventDefault on an anchor with a real href", () => {
    document.body.innerHTML = `<a class="UIb" id="lnk" href="/page/1" data-value="/page/1">Go</a>`;
    btnManager.destroy();
    btnManager.scan();

    const ev = new MouseEvent("click", { bubbles: true, cancelable: true });
    document.querySelector<HTMLElement>("#lnk")!.dispatchEvent(ev);

    expect(ev.defaultPrevented).toBe(false);
  });

  it("preventDefaults an anchor with a placeholder href", () => {
    document.body.innerHTML = `<a class="UIb" id="lnk" href="#" data-value="x">Go</a>`;
    btnManager.destroy();
    btnManager.scan();

    const ev = new MouseEvent("click", { bubbles: true, cancelable: true });
    document.querySelector<HTMLElement>("#lnk")!.dispatchEvent(ev);

    expect(ev.defaultPrevented).toBe(true);
  });

  it("destroy() unbinds and scan() re-binds", () => {
    expect(b1().dataset.uibBound).toBe("1");
    btnManager.destroy();
    expect(b1().dataset.uibBound).toBeUndefined();
    btnManager.scan();
    expect(b1().dataset.uibBound).toBe("1");
  });
});
