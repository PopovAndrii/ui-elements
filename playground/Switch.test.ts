import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Switch } from "../src/Switch";

describe("Switch", () => {
  let sw: Switch;

  const markup = `
    <div class="UIsw" role="switch" tabindex="0">
      <label class="UIsw-label" for="s1" id="label-s1">On/off</label>
      <input type="checkbox" id="s1" hidden>
      <span class="UIsw-slider"></span>
    </div>
    <div class="UIsw" role="switch" tabindex="0">
      <label class="UIsw-label" for="s2" id="label-s2">Disabled</label>
      <input type="checkbox" id="s2" hidden disabled>
      <span class="UIsw-slider"></span>
    </div>
  `;

  beforeEach(() => {
    document.body.innerHTML = markup;
    sw = new Switch();
  });

  afterEach(() => {
    sw.destroy();
  });

  const enabled = () =>
    document.querySelectorAll<HTMLElement>(".UIsw")[0];
  const disabled = () =>
    document.querySelectorAll<HTMLElement>(".UIsw")[1];

  it("reflects the initial checked state in aria-checked", () => {
    expect(enabled().getAttribute("aria-checked")).toBe("false");
  });

  it("toggles and emits ui-switch-change on slider click", () => {
    const el = enabled();
    const checkbox = el.querySelector<HTMLInputElement>("input")!;
    const handler = vi.fn();
    el.addEventListener("ui-switch-change", handler);

    (el.querySelector(".UIsw-slider") as HTMLElement).click();

    expect(checkbox.checked).toBe(true);
    expect(el.getAttribute("aria-checked")).toBe("true");
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("true");
  });

  // Regression: the keyboard path used to set checkbox.checked directly without
  // checking the disabled state.
  it("keyboard ignores a disabled switch (regression)", () => {
    const el = disabled();
    const checkbox = el.querySelector<HTMLInputElement>("input")!;
    const handler = vi.fn();
    el.addEventListener("ui-switch-change", handler);

    el.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );

    expect(checkbox.checked).toBe(false);
    expect(handler).not.toHaveBeenCalled();
  });

  // Regression: keyboard used to fire only the custom event (no native change),
  // diverging from the click path. Now both fire.
  it("keyboard dispatches a native change and the custom event (regression)", () => {
    const el = enabled();
    const checkbox = el.querySelector<HTMLInputElement>("input")!;
    const nativeHandler = vi.fn();
    const customHandler = vi.fn();
    checkbox.addEventListener("change", nativeHandler);
    el.addEventListener("ui-switch-change", customHandler);

    el.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );

    expect(checkbox.checked).toBe(true);
    expect(nativeHandler).toHaveBeenCalledTimes(1);
    expect(customHandler).toHaveBeenCalledTimes(1);
  });

  it("keyboard does nothing when the state would not change", () => {
    const el = enabled();
    const customHandler = vi.fn();
    el.addEventListener("ui-switch-change", customHandler);

    // Already off; ArrowLeft keeps it off → no event.
    el.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
    );
    expect(customHandler).not.toHaveBeenCalled();
  });

  // WAI-ARIA switch pattern: Space (and Enter) toggle the switch.
  it.each([" ", "Enter"])("toggles on %s key", (key) => {
    const el = enabled();
    const checkbox = el.querySelector<HTMLInputElement>("input")!;
    const handler = vi.fn();
    el.addEventListener("ui-switch-change", handler);

    el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    expect(checkbox.checked).toBe(true);

    el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    expect(checkbox.checked).toBe(false);

    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("Space is ignored on a disabled switch", () => {
    const el = disabled();
    const checkbox = el.querySelector<HTMLInputElement>("input")!;

    el.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));

    expect(checkbox.checked).toBe(false);
  });

  it("setValue(el, value) updates state and emits", () => {
    const el = enabled();
    const checkbox = el.querySelector<HTMLInputElement>("input")!;
    const handler = vi.fn();
    el.addEventListener("ui-switch-change", handler);

    sw.setValue(el, true);

    expect(checkbox.checked).toBe(true);
    expect(el.getAttribute("aria-checked")).toBe("true");
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("setValue(el, value, { silent: true }) does not emit", () => {
    const el = enabled();
    const checkbox = el.querySelector<HTMLInputElement>("input")!;
    const handler = vi.fn();
    el.addEventListener("ui-switch-change", handler);

    sw.setValue(el, true, { silent: true });

    expect(checkbox.checked).toBe(true);
    expect(el.getAttribute("aria-checked")).toBe("true");
    expect(handler).not.toHaveBeenCalled();
  });

  it("destroy() unbinds and scan() re-binds", () => {
    const el = enabled();
    expect(el.dataset.uiswBound).toBe("1");
    sw.destroy();
    expect(el.dataset.uiswBound).toBeUndefined();
    sw.scan();
    expect(el.dataset.uiswBound).toBe("1");
  });
});
