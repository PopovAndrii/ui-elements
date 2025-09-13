import { test, describe, it, expect, beforeEach } from "vitest";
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
