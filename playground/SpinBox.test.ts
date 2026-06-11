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

  it("setValue clamps, syncs buttons and emits by default", () => {
    fixture(`data-step="0" data-min="1" data-max="11"`);
    sp = new SpinBox();
    const el = document.querySelector<HTMLElement>(".UIsp")!;
    const handler = vi.fn();
    input().addEventListener("ui-spinbox-change", handler);

    sp.setValue(el, 99); // above max → clamped

    expect(input().value).toBe("11");
    expect(btns()[1].disabled).toBe(true); // up disabled at max
    expect(btns()[0].disabled).toBe(false); // down enabled
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("11");
  });

  it("setValue with { silent: true } sets value and syncs buttons without emitting", () => {
    fixture(`data-step="0" data-min="1" data-max="11"`);
    sp = new SpinBox();
    const el = document.querySelector<HTMLElement>(".UIsp")!;
    const handler = vi.fn();
    input().addEventListener("ui-spinbox-change", handler);

    sp.setValue(el, 1, { silent: true }); // at min

    expect(input().value).toBe("1");
    expect(btns()[0].disabled).toBe(true); // down disabled at min
    expect(btns()[1].disabled).toBe(false); // up re-enabled
    expect(handler).not.toHaveBeenCalled();
  });

  it("setValue flashes by default and skips flash with { flash: false }", () => {
    fixture(`data-step="0" data-min="1" data-max="11"`);
    sp = new SpinBox();
    const el = document.querySelector<HTMLElement>(".UIsp")!;

    sp.setValue(el, 6);
    expect(el.classList.contains("UIsp--flash")).toBe(true);

    el.classList.remove("UIsp--flash");
    sp.setValue(el, 7, { flash: false });
    expect(el.classList.contains("UIsp--flash")).toBe(false);
  });

  it("silent and flash are independent flags", () => {
    fixture(`data-step="0" data-min="1" data-max="11"`);
    sp = new SpinBox();
    const el = document.querySelector<HTMLElement>(".UIsp")!;
    const handler = vi.fn();
    input().addEventListener("ui-spinbox-change", handler);

    // silent, but flash still allowed by design
    sp.setValue(el, 6, { silent: true, flash: true });
    expect(handler).not.toHaveBeenCalled();
    expect(el.classList.contains("UIsp--flash")).toBe(true);

    // quiet bulk fill: no event, no flash
    el.classList.remove("UIsp--flash");
    sp.setValue(el, 7, { silent: true, flash: false });
    expect(handler).not.toHaveBeenCalled();
    expect(el.classList.contains("UIsp--flash")).toBe(false);

    // event fires, but no flash
    sp.setValue(el, 8, { flash: false });
    expect(handler).toHaveBeenCalledTimes(1);
    expect(el.classList.contains("UIsp--flash")).toBe(false);
  });

  it("refresh() re-syncs buttons for a directly assigned value without emitting", () => {
    fixture(`data-step="0" data-min="1" data-max="11"`);
    sp = new SpinBox();
    const el = document.querySelector<HTMLElement>(".UIsp")!;
    const handler = vi.fn();
    input().addEventListener("ui-spinbox-change", handler);

    input().value = "1"; // direct assignment bypassing setValue
    sp.refresh(el);

    expect(btns()[0].disabled).toBe(true); // down now disabled at min
    expect(handler).not.toHaveBeenCalled();
  });

  it("stays positive-only by default: the '-' key is blocked and held values bounce off zero", () => {
    fixture(`data-step="0" data-min="-10"`, "0");
    sp = new SpinBox();

    const minus = new KeyboardEvent("keydown", {
      key: "-",
      cancelable: true,
    });
    input().dispatchEvent(minus);
    expect(minus.defaultPrevented).toBe(true);

    // Without data-negative, adjust() runs through Math.abs: 0 → -1, then
    // abs(-1)=1 → 0 — the value cannot walk below zero.
    btns()[0].click(); // down
    expect(input().value).toBe("-1");
    btns()[0].click(); // down again: abs flips it back
    expect(input().value).toBe("0");
  });

  it("data-negative opts in: '-' allowed at the start, buttons walk down to a negative min", () => {
    fixture(`data-step="0" data-min="-10" data-negative`, "0");
    sp = new SpinBox();

    const minusAtStart = new KeyboardEvent("keydown", {
      key: "-",
      cancelable: true,
    });
    input().setSelectionRange(0, 0);
    input().dispatchEvent(minusAtStart);
    expect(minusAtStart.defaultPrevented).toBe(false);

    btns()[0].click(); // 0 → -1
    btns()[0].click(); // -1 → -2
    expect(input().value).toBe("-2");

    const el = document.querySelector<HTMLElement>(".UIsp")!;
    sp.setValue(el, -99, { flash: false }); // below min → clamped
    expect(input().value).toBe("-10");
    expect(btns()[0].disabled).toBe(true); // down disabled at min
  });

  it("data-negative still rejects a second '-' or one typed mid-value", () => {
    fixture(`data-step="0" data-min="-10" data-negative`, "-5");
    sp = new SpinBox();

    // caret not at the start
    const midMinus = new KeyboardEvent("keydown", {
      key: "-",
      cancelable: true,
    });
    input().setSelectionRange(2, 2);
    input().dispatchEvent(midMinus);
    expect(midMinus.defaultPrevented).toBe(true);

    // caret at the start, but the value already has a minus
    const secondMinus = new KeyboardEvent("keydown", {
      key: "-",
      cancelable: true,
    });
    input().setSelectionRange(0, 0);
    input().dispatchEvent(secondMinus);
    expect(secondMinus.defaultPrevented).toBe(true);
  });

  it("a lone '-' left in the input falls back to min on change", () => {
    fixture(`data-step="0" data-min="-10" data-negative`, "0");
    sp = new SpinBox();

    input().value = "-";
    input().dispatchEvent(new Event("change"));
    expect(input().value).toBe("-10");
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

describe("SpinBox hold-to-repeat", () => {
  const fixture = (attrs: string, value: string) => {
    document.body.innerHTML = `
      <div class="UIsp" ${attrs} role="spinbutton" tabindex="0" aria-label="Numeric input">
        <button class="UIsp__btn" type="button" aria-label="Decrease value"></button>
        <input class="UIsp__input" id="qty" type="text" value="${value}" inputmode="decimal">
        <button class="UIsp__btn" type="button" aria-label="Increase value"></button>
      </div>
    `;
  };

  let sp: SpinBox;

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    sp?.destroy();
    vi.useRealTimers();
  });

  const input = () => document.querySelector<HTMLInputElement>(".UIsp__input")!;
  const btns = () => document.querySelectorAll<HTMLButtonElement>(".UIsp__btn");
  const mouse = (el: HTMLElement, type: string) =>
    el.dispatchEvent(new MouseEvent(type, { bubbles: true }));

  // Regression: when a hold reached min, state() disabled the button and the
  // browser stopped dispatching events on it — the final click never came, so
  // ui-spinbox-change was never emitted and the interval kept running.
  it("hold reaching min: emits once, stops the timer on the disabled button", () => {
    fixture(`data-step="0" data-min="1"`, "3");
    sp = new SpinBox();
    const handler = vi.fn();
    input().addEventListener("ui-spinbox-change", handler);
    const down = btns()[0];

    mouse(down, "mousedown");
    vi.advanceTimersByTime(250); // ticks at 100/200 ms: 3 → 2 → 1 (min)

    expect(input().value).toBe("1");
    expect(down.disabled).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("1");

    // no mouseup/mouseleave/click will arrive on a disabled button — the
    // timer must already be stopped (no runaway interval)
    vi.advanceTimersByTime(1000);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(input().value).toBe("1");
  });

  // Regression: mouseup ran stopTimer before the browser click, whose
  // `timerId === null` guard then passed — the release added an extra step.
  it("releasing a hold does not apply an extra step and emits exactly once", () => {
    fixture(`data-step="0" data-min="1"`, "9");
    sp = new SpinBox();
    const handler = vi.fn();
    input().addEventListener("ui-spinbox-change", handler);
    const down = btns()[0];

    mouse(down, "mousedown");
    vi.advanceTimersByTime(300); // 3 ticks: 9 → 8 → 7 → 6
    mouse(down, "mouseup");
    mouse(down, "click"); // the browser fires click after mouseup

    expect(input().value).toBe("6"); // not 5: the trailing click is consumed
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("6");

    // a later standalone click works normally again
    mouse(down, "click");
    expect(input().value).toBe("5");
    expect(handler).toHaveBeenCalledTimes(2);
  });

  // Regression: dragging off the button stopped the timer silently — the
  // value had changed but ui-spinbox-change was never emitted.
  it("dragging off the button mid-hold still emits the change", () => {
    fixture(`data-step="0" data-min="1"`, "9");
    sp = new SpinBox();
    const handler = vi.fn();
    input().addEventListener("ui-spinbox-change", handler);
    const down = btns()[0];

    mouse(down, "mousedown");
    vi.advanceTimersByTime(150); // 1 tick: 9 → 8
    mouse(down, "mouseleave");

    expect(input().value).toBe("8");
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("8");
  });

  it("a quick press below one repeat interval stays a single click", () => {
    fixture(`data-step="0" data-min="1"`, "5");
    sp = new SpinBox();
    const handler = vi.fn();
    input().addEventListener("ui-spinbox-change", handler);
    const up = btns()[1];

    mouse(up, "mousedown");
    vi.advanceTimersByTime(50); // released before the first 150 ms tick
    mouse(up, "mouseup");
    mouse(up, "click");

    expect(input().value).toBe("6");
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
