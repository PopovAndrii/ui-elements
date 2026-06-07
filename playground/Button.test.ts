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
    btnManager.setValue(b1(), "ETH/USDT", "Sell");
    expect(b1().dataset.value).toBe("ETH/USDT");
    expect(b1().textContent).toBe("Sell");
  });

  it("destroy() unbinds and scan() re-binds", () => {
    expect(b1().dataset.uibBound).toBe("1");
    btnManager.destroy();
    expect(b1().dataset.uibBound).toBeUndefined();
    btnManager.scan();
    expect(b1().dataset.uibBound).toBe("1");
  });
});
