import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Select } from "../src/Select";

// jsdom has no layout engine; Select calls scrollIntoView during navigation.
beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

describe("Select", () => {
  let sel: Select;

  const markup = `
    <div class="UIselect" id="mySelect" tabindex="0" role="listbox">
      <input type="hidden" name="myId">
      <span class="UIselect-selected">Select an option</span>
      <ul class="UIselect-options" hidden>
        <li class="UIselect-options__search" role="search">
          <input type="text" value="">
        </li>
        <li class="UIselect-options__items" role="presentation">
          <ul>
            <li role="option" data-value="1">Apple</li>
            <li role="option" data-value="2">Banana</li>
            <li role="presentation" class="divider" aria-hidden="true"></li>
            <li role="option" data-value="3" aria-selected="true">Cherry</li>
          </ul>
        </li>
      </ul>
    </div>
  `;

  beforeEach(() => {
    document.body.innerHTML = markup;
    sel = new Select();
  });

  afterEach(() => {
    // dispose() removes the lifetime-scoped global listener too, so listeners
    // from previous tests don't leak into later ones.
    sel.dispose();
  });

  const refs = () => {
    const root = document.querySelector(".UIselect") as HTMLElement;
    return {
      root,
      selected: root.querySelector(".UIselect-selected") as HTMLElement,
      options: root.querySelector(".UIselect-options") as HTMLElement,
      search: root.querySelector(
        ".UIselect-options__search input",
      ) as HTMLInputElement,
      items: Array.from(
        root.querySelectorAll<HTMLElement>(".UIselect-options__items ul li"),
      ),
    };
  };

  it("binds the element and applies the default aria-selected value", () => {
    const { root, selected } = refs();
    expect(root.dataset.uiselBound).toBe("1");
    expect(selected.textContent).toBe("Cherry");
  });

  it("destroy() unbinds and scan() re-binds the element", () => {
    const { root } = refs();
    sel.destroy();
    expect(root.dataset.uiselBound).toBeUndefined();
    sel.scan();
    expect(root.dataset.uiselBound).toBe("1");
  });

  it("emits ui-select-change with the chosen value on item click", () => {
    const { root, items } = refs();
    const handler = vi.fn();
    root.addEventListener("ui-select-change", handler);

    const banana = items.find((li) => li.dataset.value === "2")!;
    banana.click();

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("2");
  });

  it("opens on click and closes on an outside click", () => {
    const { selected, options } = refs();
    selected.click();
    expect(options.hidden).toBe(false);

    document.body.click();
    expect(options.hidden).toBe(true);
  });

  // Regression: the outside-click listener used to be torn down by the first
  // destroy()+scan() cycle because it shared the per-rebind AbortController.
  it("outside-click still closes after a destroy()+scan() cycle (regression)", () => {
    sel.destroy();
    sel.scan();

    const { selected, options } = refs();
    selected.click();
    expect(options.hidden).toBe(false);

    document.body.click();
    expect(options.hidden).toBe(true);
  });

  // Regression: search filtering used to remove/re-append <li> nodes (DOM
  // thrash); it now toggles `hidden` in place, so the nodes stay attached.
  it("search filters by toggling hidden without detaching nodes (regression)", () => {
    const { search, items } = refs();

    search.value = "ban";
    search.dispatchEvent(new Event("input"));

    const apple = items.find((li) => li.dataset.value === "1")!;
    const banana = items.find((li) => li.dataset.value === "2")!;

    // All original nodes remain in the DOM (not removed).
    expect(items.every((li) => li.isConnected)).toBe(true);
    expect(banana.hidden).toBe(false);
    expect(apple.hidden).toBe(true);

    // Clearing the query reveals everything again.
    search.value = "";
    search.dispatchEvent(new Event("input"));
    expect(items.every((li) => !li.hidden)).toBe(true);
  });

  // Regression: keydown used to route every key (incl. Tab) into the search
  // box, trapping focus inside an open select until an option was chosen.
  it("Tab closes an open list instead of trapping focus in search (regression)", () => {
    const { root, selected, options, search } = refs();
    selected.click(); // open
    expect(options.hidden).toBe(false);

    const focusSpy = vi.spyOn(search, "focus");
    root.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true }),
    );

    expect(options.hidden).toBe(true); // list closed
    expect(focusSpy).not.toHaveBeenCalled(); // focus not yanked into search
  });

  const key = (root: HTMLElement, k: string) =>
    root.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

  // Regression: the arrow index was a persistent counter starting at -1, so
  // navigation always restarted from the first option instead of continuing
  // from the current selection (set by click, markup default or setValue).
  it("arrow navigation continues from the current selection", () => {
    const { root, selected, items } = refs();

    const banana = items.find((li) => li.dataset.value === "2")!;
    banana.click(); // select "Banana" (closes the list)

    key(root, "ArrowDown"); // reopens and moves from Banana

    expect(selected.textContent).toBe("Cherry");
    expect(
      items
        .find((li) => li.dataset.value === "3")!
        .getAttribute("aria-selected"),
    ).toBe("true");
  });

  // Regression: items hidden by the search filter still participated in
  // ArrowUp/ArrowDown cycling — invisible options got "selected".
  it("arrow navigation skips items hidden by the search filter", () => {
    const { root, selected, search } = refs();

    selected.click(); // open
    search.value = "ban";
    search.dispatchEvent(new Event("input")); // only "Banana" stays visible

    key(root, "ArrowDown");

    expect(selected.textContent).toBe("Banana");
  });

  it("Enter commits the arrow-highlighted option and closes the list", () => {
    const { root, options } = refs();
    const handler = vi.fn();
    root.addEventListener("ui-select-change", handler);

    key(root, "ArrowDown"); // opens, moves Cherry → Apple
    key(root, "Enter");

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail.value).toBe("1");
    expect(options.hidden).toBe(true);
  });

  it("Enter on a closed select opens the list without re-emitting", () => {
    const { root, options } = refs();
    const handler = vi.fn();
    root.addEventListener("ui-select-change", handler);

    key(root, "Enter");

    expect(options.hidden).toBe(false);
    expect(handler).not.toHaveBeenCalled();
  });

  // Regression: closeAll() non-null-asserted the options list for every
  // .UIselect in the document — one malformed select made every outside
  // click (and every toggle) throw a TypeError.
  it("closeAll() skips a malformed select without an options list (regression)", () => {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div class="UIselect" id="broken"></div>',
    );

    const { selected, options } = refs();
    expect(() => selected.click()).not.toThrow(); // toggle runs closeAll too
    expect(options.hidden).toBe(false);

    expect(() => document.body.click()).not.toThrow();
    expect(options.hidden).toBe(true);
  });

  it("setValue() updates the selected label and hidden input", () => {
    const { root } = refs();
    const input = root.querySelector(
      "input[type='hidden']",
    ) as HTMLInputElement;

    sel.setValue(root, "1");

    expect(input.value).toBe("1");
    expect(
      (root.querySelector(".UIselect-selected") as HTMLElement).textContent,
    ).toBe("Apple");
  });
});
