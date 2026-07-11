import "../src/scss/theme-light.scss";
import "../src/scss/theme-dark.scss";
import "../src/scss/theme-dark-neon.scss";
import "../src/scss/theme-light-neon.scss";
import "../src/scss/theme-light-solarized.scss";
import "../src/scss/theme-dark-solarized.scss";
import "../src/scss/style.scss";
import "../src/scss/base.scss"; // opt-in page normalize (this demo is the host page)

import { ButtonGroup } from "../src/ButtonGroup.ts";
import { Button } from "../src/Button.ts";
import { SpinBox } from "../src/SpinBox.ts";
import { Switch } from "../src/Switch.ts";
import { Select } from "../src/Select.ts";
import { Toast } from "../src/Toast.ts";
import type { ToastPosition } from "../src/Toast.ts";
import { Nav } from "../src/Nav.ts";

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
      5: "light-solarized",
      6: "dark-solarized",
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

// Toast is imperative (no markup to scan), so it skips ComponentManager: we
// inject its demo fragment directly and drive the manager from button clicks.
document.addEventListener("DOMContentLoaded", async () => {
  await include("#toast", "toast.html");

  let toast: Toast | null = new Toast({
    position: "top-right",
    maxVisible: 5,
    duration: 5000,
  });

  const setBtnDisabled = (selector: string, disabled: boolean) => {
    const btn = document.querySelector<HTMLButtonElement>(selector);
    if (btn) btn.disabled = disabled;
  };

  // One manager per corner/edge — each owns its own container, so toasts can
  // pop in several positions at once. Built lazily on first use.
  const byPosition = new Map<ToastPosition, Toast>();
  const positionManager = (position: ToastPosition): Toast => {
    let mgr = byPosition.get(position);
    if (!mgr) {
      mgr = new Toast({ position, maxVisible: 5, duration: 5000 });
      byPosition.set(position, mgr);
    }
    return mgr;
  };

  document.addEventListener("click", (e) => {
    const positionBtn = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-toast-position]",
    );
    if (positionBtn) {
      const position = positionBtn.dataset.toastPosition as ToastPosition;
      positionManager(position).info(`Toast at ${position}`);
      return;
    }

    const id = (e.target as HTMLElement).id;
    if (!id.startsWith("toast")) return;

    switch (id) {
      case "toastDefaultBtn":
        toast?.show("Default notification");
        break;
      case "toastSuccessBtn":
        toast?.success("Saved successfully");
        break;
      case "toastDangerBtn":
        toast?.danger("Something went wrong");
        break;
      case "toastInfoBtn":
        toast?.info("Heads up — new update available");
        break;
      case "toastWarningBtn":
        toast?.warning("Your session expires soon");
        break;
      case "toastPrimaryBtn":
        toast?.primary("Welcome back!");
        break;
      case "toastStickyBtn":
        toast?.show("Sticky message — close it manually", { duration: false });
        break;
      case "toastManualBtn":
        // Sticky, but no timestamp — pure manual-close.
        toast?.show("Manual close only — no timer, no timestamp", {
          duration: false,
          timestamp: false,
        });
        break;
      case "toastHtmlBtn":
        toast?.show(
          "<strong>Bold</strong> and <em>italic</em> via opt-in. /n Long long long text <br><div>Test div block</div>",
          {
            html: true,
            type: "info",
          },
        );
        break;
      case "toastUpdateBtn":
        // Same id → updates the live toast in place instead of stacking.
        toast?.show(`Updated at ${new Date().toLocaleTimeString()}`, {
          id: "demo-update",
          type: "primary",
          duration: false,
        });
        break;
      case "toastClearBtn":
        toast?.clear();
        break;
      case "toastDestroyBtn":
        toast?.destroy();
        toast = null;
        setBtnDisabled("#toastDestroyBtn", true);
        setBtnDisabled("#toastInitBtn", false);
        break;
      case "toastInitBtn":
        toast = new Toast({
          position: "top-right",
          maxVisible: 5,
          duration: 5000,
        });
        setBtnDisabled("#toastInitBtn", true);
        setBtnDisabled("#toastDestroyBtn", false);
        break;
    }
  });
});

// Nav owns markup that is already in index.html (it is the page's own header),
// so it needs no include() — just a scan.
document.addEventListener("DOMContentLoaded", () => {
  const nav = new Nav();
  const bar = document.querySelector<HTMLElement>("#site-nav");
  const log = document.querySelector<HTMLElement>("#nav-log");
  if (!bar || !log) return;

  const write = (line: string) => {
    log.textContent = `${line}\n${log.textContent}`;
  };

  // The Switch and the Select that live on the bar get their own instances,
  // scoped with `root` to the nav: the demos further down the page destroy and
  // re-init theirs on a button, and a document-wide scan would take these with
  // them.
  new Switch({}, false, { root: bar });
  new Select({}, false, { root: bar });
  new SpinBox({}, false, { root: bar });
  new ButtonGroup({}, false, { root: bar });

  bar.addEventListener("ui-spinbox-change", (e) => {
    write(`qty: ${(e as CustomEvent<{ value: string }>).detail.value}`);
  });
  bar.addEventListener("ui-button-group-change", (e) => {
    write(`view: ${(e as CustomEvent<{ value: string }>).detail.value}`);
  });

  // The theme toggle is pinned outside the panel precisely so it keeps working
  // while the drawer is open — this is that promise being kept.
  bar.querySelector("#nav-theme")?.addEventListener("ui-switch-change", (e) => {
    const on = (e as CustomEvent<{ value: string }>).detail.value === "true";
    const theme = on ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    allH1.forEach((h) => (h.innerHTML = theme));
    write(`theme: ${theme}`);
  });

  bar.querySelector("#nav-lang")?.addEventListener("ui-select-change", (e) => {
    write(`lang: ${(e as CustomEvent<{ value: string }>).detail.value}`);
  });

  bar.addEventListener("ui-nav-open", () => write("ui-nav-open"));
  bar.addEventListener("ui-nav-close", () => write("ui-nav-close"));

  document.querySelector("#nav-open")?.addEventListener("click", () => {
    nav.open(bar);
  });
  document.querySelector("#nav-close")?.addEventListener("click", () => {
    nav.close(bar);
  });
  document.querySelector("#nav-sticky")?.addEventListener("click", () => {
    const sticky = bar.classList.toggle("UInav--sticky");
    write(`sticky: ${sticky}`);
  });
  document.querySelector("#nav-autohide")?.addEventListener("click", () => {
    // Auto-hide is a sticky bar getting out of the way — on a bar that scrolls
    // off anyway it would hide nothing, so turn sticky back on with it.
    const auto = bar.classList.toggle("UInav--auto-hide");
    if (auto) bar.classList.add("UInav--sticky");
    write(`auto-hide: ${auto}`);
  });

  // Both knobs are plain custom properties on the bar — no API, no re-init.
  document.querySelector("#nav-width")?.addEventListener("change", (e) => {
    bar.style.setProperty(
      "--n-drawer-w",
      (e.target as HTMLSelectElement).value,
    );
  });
  document.querySelector("#nav-backdrop")?.addEventListener("change", (e) => {
    bar.style.setProperty(
      "--n-backdrop",
      (e.target as HTMLSelectElement).value,
    );
  });

  initRescanDemo();
});
