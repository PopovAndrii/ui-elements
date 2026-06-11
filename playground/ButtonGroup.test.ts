import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ButtonGroup } from "../src/ButtonGroup";

describe("ButtonGroup", () => {
  let bg: ButtonGroup;

  const markup = `
    <div class="UIbg" id="myGroup" role="group" aria-label="radio group">
      <input type="radio" class="UIbg-input" value="one" name="r" id="r1">
      <label class="UIbg-btn" for="r1">One</label>

      <input type="radio" class="UIbg-input" value="two" name="r" id="r2">
      <label class="UIbg-btn" for="r2">Two</label>

      <input type="radio" class="UIbg-input" value="three" name="r" id="r3" disabled>
      <label class="UIbg-btn" for="r3">Three</label>
    </div>
  `;

  beforeEach(() => {
    document.body.innerHTML = markup;
    bg = new ButtonGroup();
  });

  afterEach(() => {
    bg.destroy();
  });

  const group = () => document.querySelector(".UIbg") as HTMLElement;
  const input = (id: string) =>
    document.querySelector<HTMLInputElement>(`#${id}`)!;

  it("binds the group", () => {
    expect(group().dataset.uibgBound).toBe("1");
  });

  it("emits ui-button-group-change with the selected value on input click", () => {
    const handler = vi.fn();
    group().addEventListener("ui-button-group-change", handler);

    input("r2").click();

    expect(input("r2").checked).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("two");
  });

  it("setValue() selects the matching input and updates aria-checked", () => {
    bg.setValue(group(), "two");

    const label2 = document.querySelector<HTMLLabelElement>('label[for="r2"]')!;
    expect(input("r2").checked).toBe(true);
    expect(label2.getAttribute("aria-checked")).toBe("true");
  });

  it("keeps a disabled input disabled across destroy()/scan()", () => {
    sw_assertDisabled();
    bg.destroy();
    bg.scan();
    sw_assertDisabled();

    function sw_assertDisabled() {
      expect(input("r3").disabled).toBe(true);
    }
  });

  // Regression: the label click handler used to mark a disabled option
  // aria-checked="true" even though its input never fires — visual/ARIA
  // state desynced from the real value.
  it("clicking a disabled option's label does not mark it checked", () => {
    const handler = vi.fn();
    group().addEventListener("ui-button-group-change", handler);
    const label3 = document.querySelector<HTMLLabelElement>('label[for="r3"]')!;

    label3.click();

    expect(label3.getAttribute("aria-checked")).toBe("false");
    expect(input("r3").checked).toBe(false);
    expect(handler).not.toHaveBeenCalled();
  });

  it("clicking a disabled option keeps the current selection intact", () => {
    const label1 = document.querySelector<HTMLLabelElement>('label[for="r1"]')!;
    const label3 = document.querySelector<HTMLLabelElement>('label[for="r3"]')!;

    label1.click(); // select "One"
    expect(label1.getAttribute("aria-checked")).toBe("true");

    const handler = vi.fn();
    group().addEventListener("ui-button-group-change", handler);

    label3.click(); // disabled option

    expect(label1.getAttribute("aria-checked")).toBe("true"); // unchanged
    expect(label3.getAttribute("aria-checked")).toBe("false");
    expect(input("r3").checked).toBe(false);
    expect(handler).not.toHaveBeenCalled();
  });

  it("destroy() unbinds and scan() re-binds", () => {
    expect(group().dataset.uibgBound).toBe("1");
    bg.destroy();
    expect(group().dataset.uibgBound).toBeUndefined();
    bg.scan();
    expect(group().dataset.uibgBound).toBe("1");
  });
});
