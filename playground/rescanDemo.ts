import { Button, getButtonManager, resetManagers } from "../src/index.ts";

/**
 * Interactive demo for the idempotent re-scan work.
 * Uses dedicated `jsdemo-*` selectors so the page-wide Button manager
 * (which scans `.UIb`) never touches these buttons — each demo is isolated.
 */
export function initRescanDemo(): void {
  const logEl = document.getElementById("rescan-log");

  const log = (msg: string) => {
    if (!logEl) return;
    const stamp = new Date().toLocaleTimeString();
    logEl.textContent = `${stamp}  ${msg}\n${logEl.textContent ?? ""}`;
  };

  const valueOf = (e: Event) => (e as CustomEvent).detail.value;

  // ---- Double-bind guard -----------------------------------------------
  document
    .getElementById("guard-root")
    ?.addEventListener("ui-button-change", (e) =>
      log(`Guard: ui-button-change fired ONCE (value=${valueOf(e)})`),
    );

  document.getElementById("guard-init")?.addEventListener("click", () => {
    new Button({ main: "jsdemo-guard" });
    new Button({ main: "jsdemo-guard" });
    new Button({ main: "jsdemo-guard" });
    log("Guard: ran new Button() ×3 — now click the button, it fires once.");
  });

  // ---- Scope by root ---------------------------------------------------
  const scopeRoot = document.getElementById("scope-root");
  let scopeBound = false;

  // Manager-dispatched event => proves the button is bound by the lib.
  document
    .getElementById("rescan-demo")
    ?.addEventListener("ui-button-change", (e) => {
      const v = valueOf(e);
      if (v === "inside" || v === "outside") {
        log(`Scope: "${v}" → ui-button-change fired ✅ (BOUND)`);
      }
    });

  document.getElementById("scope-init")?.addEventListener("click", () => {
    if (scopeRoot)
      new Button({ main: "jsdemo-scope" }, false, { root: scopeRoot });
    scopeBound = true;
    log("Scope: created a manager scoped to #scope-root. Try both buttons.");
  });

  // Raw clicks (always logged) so there is feedback even before binding.
  document.getElementById("scope-inside")?.addEventListener("click", () => {
    if (!scopeBound) {
      log("Scope: clicked INSIDE — but no manager yet. Press the init button.");
    }
    // When bound, the ui-button-change handler above also logs ✅.
  });

  document.getElementById("scope-outside")?.addEventListener("click", () => {
    log(
      scopeBound
        ? "Scope: clicked OUTSIDE — manager ignored it ❌ (out of root)."
        : "Scope: clicked OUTSIDE — no manager yet. Press the init button.",
    );
  });

  // ---- Auto re-scan (observe) ------------------------------------------
  const observeRoot = document.getElementById("observe-root");
  let observeManager: Button | null = null;
  let added = 0;

  observeRoot?.addEventListener("ui-button-change", (e) =>
    log(`Observe: "${valueOf(e)}" fired — it was auto-bound by the observer`),
  );

  document.getElementById("observe-init")?.addEventListener("click", () => {
    observeManager?.destroy();
    if (observeRoot) {
      observeManager = new Button({ main: "jsdemo-observe" }, false, {
        root: observeRoot,
        observe: true,
      });
    }
    log("Observe: observing #observe-root. Now press 'Add dynamic button'.");
  });

  document.getElementById("observe-add")?.addEventListener("click", () => {
    if (!observeRoot) return;
    added += 1;
    const btn = document.createElement("button");
    btn.className = "jsdemo-btn jsdemo-observe";
    btn.dataset.value = `dynamic-${added}`;
    btn.textContent = `Dynamic #${added} (click me)`;
    observeRoot.appendChild(btn);
    log(`Observe: appended dynamic-${added}; observer binds it (~50ms).`);
  });

  // ---- Singleton factory -----------------------------------------------
  document.getElementById("factory-run")?.addEventListener("click", () => {
    resetManagers();
    const a = getButtonManager({ main: "jsdemo-factory" });
    const b = getButtonManager({ main: "jsdemo-factory" });
    log(`Factory: getButtonManager() === getButtonManager() → ${a === b}`);
  });
}
