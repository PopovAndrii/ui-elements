import "../src/scss/theme-light.scss";
import "../src/scss/theme-dark.scss";
import "../src/scss/theme-dark-neon.scss";
import "../src/scss/theme-light-neon.scss";
import "../src/scss/style.scss";
import "../src/scss/base.scss"; // opt-in page normalize (this demo is the host page)

import { ButtonGroup } from "../src/ButtonGroup.ts";
import { Button } from "../src/Button.ts";
import { SpinBox } from "../src/SpinBox.ts";
import { Switch } from "../src/Switch.ts";
import { Select } from "../src/Select.ts";

import { initQuestionTooltips } from "../src/questionLabel.ts";

import { ComponentManager } from "./components/ts/ComponentManager.ts";
import { initRescanDemo } from "./rescanDemo.ts";

// One call covers every `.UIql` on the page, including the ones injected later
// via `include()` — the listeners are delegated on `document`.
initQuestionTooltips();

/// <reference types="./vite-env.d.ts" />

const htmlModules = import.meta.glob("./components/*.html", {
  query: "?raw",
  import: "default",
});

async function include(selector: string, filename: string) {
  const el = document.querySelector(selector);
  if (!el) return;

  const path = `./components/${filename}`;
  const loader = htmlModules[path];
  if (!loader) {
    console.warn("No such file:", path);
    return;
  }

  const html = (await loader()) as string;
  el.innerHTML = html;
}

const allH1 = document.querySelectorAll<HTMLElement>(".theme-text");

// chenge themes
document.addEventListener("click", (e) => {
  if (e.target === document.body || e.target === document.documentElement) {
    const html = document.documentElement;

    const theme: Record<number, string> = {
      1: "light",
      2: "dark",
      3: "light-neon",
      4: "dark-neon",
    };

    const currentKey =
      Number(
        Object.keys(theme).find(
          (key) => theme[Number(key)] === html.dataset.theme,
        ),
      ) || 1;

    const totalThemes = Object.keys(theme).length;
    const nextKey = (currentKey % totalThemes) + 1;

    html.dataset.theme = theme[nextKey];

    allH1.forEach((e) => {
      e.innerHTML = html.dataset.theme ?? "";
    });
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const spinboxManager: ComponentManager<SpinBox> =
    new ComponentManager<SpinBox>(
      "#spinbox",
      SpinBox,
      { main: "UIsp" },
      include,
      {
        btnDestroySelector: "#spinboxDestroyBtn",
        btnInitSelector: "#spinboxInitBtn",
      },
    );

  spinboxManager.initializeDemo();

  document.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id === "spinboxSetValueBtn") {
      const instance = spinboxManager.getInstance();
      const spinboxEl = document.getElementById("mySpinbox") as HTMLElement;
      instance?.setValue(spinboxEl, 3.1415);
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const selectManager: ComponentManager<Switch> = new ComponentManager<Switch>(
    "#switch",
    Switch,
    { main: "UIsw" },
    include,
    {
      btnDestroySelector: "#switchDestroyBtn",
      btnInitSelector: "#switchInitBtn",
    },
  );

  selectManager.initializeDemo();

  document.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id === "switchSetFalseBtn") {
      const instance = selectManager.getInstance();
      // console.log(instance);
      const switchEl = document
        .getElementById("firstId")
        ?.closest<HTMLElement>(".UIsw");
      if (switchEl) instance?.setValue(switchEl, false);
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const selectManager: ComponentManager<Select> = new ComponentManager<Select>(
    "#select", // element on vite page
    Select,
    { main: "UIselect" },
    include,
    {
      btnDestroySelector: "#selectDestroyBtn",
      btnInitSelector: "#selectInitBtn",
    },
  );

  selectManager.initializeDemo();

  document.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id === "selectSetElementBtn") {
      const instance = selectManager.getInstance();
      const selectEl = document.getElementById("mySelect") as HTMLElement;

      instance?.setValue(selectEl, 3);
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const buttongroupManager: ComponentManager<ButtonGroup> =
    new ComponentManager<ButtonGroup>(
      "#buttongroup", // element on vite page
      ButtonGroup,
      { main: "UIbg", btn: "UIbg-btn", input: "UIbg-input" },
      include,
      {
        btnDestroySelector: "#buttongroupDestroyBtn",
        btnInitSelector: "#buttongroupInitBtn",
      },
    );

  buttongroupManager.initializeDemo();

  document.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id === "buttongroupSetValueBtn") {
      const instance = buttongroupManager.getInstance();
      const groupEl = document.getElementById("myButtonGroup") as HTMLElement;
      instance?.setValue(groupEl, "btncheck2");
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const buttonManager: ComponentManager<Button> = new ComponentManager<Button>(
    "#button",
    Button,
    { main: "UIb" },
    include,
    {
      btnDestroySelector: "#buttonDestroyBtn",
      btnInitSelector: "#buttonInitBtn",
    },
  );

  buttonManager.initializeDemo();

  document.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id === "buttonSetValueBtn") {
      const instance = buttonManager.getInstance();
      const buttonEl = document.getElementById("myButton") as HTMLElement;
      instance?.setValue(buttonEl, "/api/users/42", { label: "Edit profile" });
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  initRescanDemo();
});
