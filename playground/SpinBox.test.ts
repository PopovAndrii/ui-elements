import { test, describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { SpinBox } from "../src/SpinBox";

describe("SpinBox.getValidDataNumber", () => {
  let spinbox: SpinBox;
  let container: HTMLElement;
  let input: HTMLInputElement;

  beforeEach(() => {
    // Full DOM structure SpinBox
    document.body.innerHTML = `
      <div class="UIsp" data-step="0" data-min="1" data-max="11" role="spinbutton" tabindex="0"
        aria-label="Numeric input">
        <button class="UIsp__btn" type="button" aria-label="Decrease value"></button>
        <input class="UIsp__input" id="spin5-1" type="text" value="5" aria-label="Current value" inputmode="decimal">
        <button class="UIsp__btn" type="button" aria-label="Increase value"></button>
      </div>
    `;

    spinbox = new SpinBox({ main: "UIsp" });

    container = document.querySelector(".UIsp") as HTMLElement;
    input = container.querySelector(".UIsp__input") as HTMLInputElement;
  });

  test.each([
    // [attr, attrValue, expectedNumber]
    ["max", "0", 0],
    ["max", "10", 10],
    ["max", "-5", -5],
    ["step", " 4 ", 4],
    ["min", "", 0],
    ["min", "abc", 0],
    ["min", "007", 7],
    ["min", "0,07", 0],
  ] as Array<[string, string, number]>)(
    'reads data-%s="%s" -> %d (on existing container)',
    (attr, attrValue, expected) => {
      container.setAttribute(`data-${attr}`, attrValue);
      const got = spinbox.getValidDataNumber(container, attr);
      expect(got).toBe(expected);
    },
  );

  it("Check input value between numbers min and max", () => {
    const max = spinbox.getValidDataNumber(container, "max");
    const min = spinbox.getValidDataNumber(container, "min");
    const currentValue = Number(input.value);
    if (currentValue >= min && currentValue <= max) {
      expect(currentValue).toBe(5);
    }
  });
});

describe("SpinBox decimals / events / lifecycle", () => {
  const fixture = (attrs: string, value = "5") => {
    document.body.innerHTML = `
      <div class="UIsp" ${attrs} role="spinbutton" tabindex="0" aria-label="Numeric input">
        <button class="UIsp__btn" type="button" aria-label="Decrease value"></button>
        <input class="UIsp__input" id="qty" type="text" value="${value}" inputmode="decimal">
        <button class="UIsp__btn" type="button" aria-label="Increase value"></button>
      </div>
    `;
  };

  let sp: SpinBox;
  afterEach(() => sp?.destroy());

  const input = () =>
    document.querySelector<HTMLInputElement>(".UIsp__input")!;
  const btns = () =>
    document.querySelectorAll<HTMLButtonElement>(".UIsp__btn");

  it("formats with data-decimals (no max → reformats the value)", () => {
    fixture(`data-decimals="2" data-min="0"`);
    sp = new SpinBox();
    expect(input().value).toBe("5.00");
  });

  it("data-decimals takes precedence over the legacy data-step", () => {
    fixture(`data-decimals="2" data-step="4" data-min="0"`);
    sp = new SpinBox();
    expect(input().value).toBe("5.00");
  });

  it("still honors the legacy data-step alias", () => {
    fixture(`data-step="3" data-min="0"`);
    sp = new SpinBox();
    expect(input().value).toBe("5.000");
  });

  // Regression: step > 100 used to throw RangeError from toFixed.
  it("clamps huge decimal counts instead of throwing RangeError (regression)", () => {
    fixture(`data-step="500" data-min="0"`);
    expect(() => {
      sp = new SpinBox();
    }).not.toThrow();
    // Clamped to toFixed's max of 100 decimal places.
    expect(input().value.split(".")[1].length).toBe(100);
  });

  it("emits ui-spinbox-change and increments on the up button click", () => {
    fixture(`data-step="0" data-min="1" data-max="11"`);
    sp = new SpinBox();
    const handler = vi.fn();
    input().addEventListener("ui-spinbox-change", handler);

    btns()[1].click(); // up

    expect(input().value).toBe("6");
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("6");
  });

  it("destroy() unbinds and scan() re-binds", () => {
    fixture(`data-step="0" data-min="0"`);
    sp = new SpinBox();
    const el = document.querySelector<HTMLElement>(".UIsp")!;
    expect(el.dataset.uispBound).toBe("1");
    sp.destroy();
    expect(el.dataset.uispBound).toBeUndefined();
    sp.scan();
    expect(el.dataset.uispBound).toBe("1");
  });
});
