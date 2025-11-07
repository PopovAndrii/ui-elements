import "../src/scss/style.scss";
import { ButtonGroup } from "../src/ButtonGroup.ts";
import { SpinBox } from "../src/SpinBox.ts";
import { Switch } from "../src/Switch.ts";
import { Select } from "../src/Select.ts";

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

include("#spinbox", "spinbox.html").then(() => {
  new SpinBox({
    main: "UIsp",
    btn: "UIsp__btn",
    input: "UIsp__input",
    disabledBtn: "disabled",
  });
});

include("#switch", "switch.html").then(() => {
  new Switch({ main: "UIsw", label: "UIswitch-label" });
});

include("#select", "select.html").then(() => {
  new Select();
});

include("#buttongroup", "button-group.html").then(() => {
  new ButtonGroup({ main: "UIbg", btn: "UIbg-btn", input: "UIbg-input" });
});
