import "../src/scss/style.scss";
import { ButtonGroup } from "../src/ButtonGroup.ts";
import { Button } from "../src/Button.ts";
import { SpinBox } from "../src/SpinBox.ts";
import { Switch } from "../src/Switch.ts";
import { Select } from "../src/Select.ts";

import { ComponentManager } from "./components/ts/ComponentManager.ts";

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
    console.warn("Нет такого файла:", path);
    return;
  }

  const html = (await loader()) as string;
  el.innerHTML = html;
}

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
      instance?.setValue("firstId", false);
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
});
