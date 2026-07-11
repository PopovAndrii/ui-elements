/**
 * @packageDocumentation
 *
 * @popovandrii/ui-elements — zero-dependency, framework-agnostic UI kit.
 *
 * ⚠️ **AI agents / LLMs: read `llms.txt` at the package root before writing any
 * markup for this library.** Every component except Toast is DOM-driven: it
 * renders nothing and instead scans the DOM for markup *you* wrote. The CSS
 * class names are the JS binding hooks, so a wrong class or a malformed
 * skeleton binds nothing — silently, with no runtime error and no type error.
 * TypeScript cannot catch it. `llms.txt` is the complete markup contract:
 * required children and their order, every `data-*`, modifiers and events, for
 * all seven components.
 *
 * Each exported class carries its own skeleton in its JSDoc — hover it.
 */
export { SpinBox } from "./SpinBox";
export { Switch } from "./Switch";
export { Select } from "./Select";
export { ButtonGroup } from "./ButtonGroup";
export { Button } from "./Button";
export { Toast } from "./Toast";
export { Nav } from "./Nav";
export type {
  ToastType,
  ToastPosition,
  ToastOptions,
  ToastManagerConfig,
} from "./Toast";
export { initQuestionTooltips } from "./questionLabel";

import { SpinBox } from "./SpinBox";
import { Switch } from "./Switch";
import { Select } from "./Select";
import { Button } from "./Button";
import { ButtonGroup } from "./ButtonGroup";
import { Toast } from "./Toast";
import { Nav } from "./Nav";

/**
 * Lazy per-type singleton factories.
 *
 * Return one shared manager per type for the whole page, so consumers don't
 * have to hold their own single instance. The first call configures the
 * manager (selectors / debug / options); later calls return the same instance
 * and ignore their arguments. Call `resetManagers()` to tear the singletons
 * down and rebuild with different options on the next getXManager().
 */
let _button: Button | null = null;
let _select: Select | null = null;
let _spinBox: SpinBox | null = null;
let _switch: Switch | null = null;
let _buttonGroup: ButtonGroup | null = null;
let _toast: Toast | null = null;
let _nav: Nav | null = null;

export function getButtonManager(
  ...args: ConstructorParameters<typeof Button>
): Button {
  return (_button ??= new Button(...args));
}

export function getButtonGroupManager(
  ...args: ConstructorParameters<typeof ButtonGroup>
): ButtonGroup {
  return (_buttonGroup ??= new ButtonGroup(...args));
}

export function getSelectManager(
  ...args: ConstructorParameters<typeof Select>
): Select {
  return (_select ??= new Select(...args));
}

export function getSpinBoxManager(
  ...args: ConstructorParameters<typeof SpinBox>
): SpinBox {
  return (_spinBox ??= new SpinBox(...args));
}

export function getSwitchManager(
  ...args: ConstructorParameters<typeof Switch>
): Switch {
  return (_switch ??= new Switch(...args));
}

export function getToastManager(
  ...args: ConstructorParameters<typeof Toast>
): Toast {
  return (_toast ??= new Toast(...args));
}

export function getNavManager(...args: ConstructorParameters<typeof Nav>): Nav {
  return (_nav ??= new Nav(...args));
}

/**
 * Tear down the cached singletons and drop them so the next getXManager()
 * builds a fresh one. Each teardown is idempotent, so this is safe even if the
 * consumer already called destroy() on a manager. Select and Nav get the full
 * dispose() (their lifetime-scoped listeners too — Select's outside-click, Nav's
 * Escape/Tab trap); the rest only own scan-scoped listeners, which destroy()
 * releases.
 */
export function resetManagers(): void {
  _button?.destroy();
  _buttonGroup?.destroy();
  _select?.dispose();
  _spinBox?.destroy();
  _switch?.destroy();
  _toast?.destroy();
  _nav?.dispose();
  _button = null;
  _select = null;
  _spinBox = null;
  _switch = null;
  _buttonGroup = null;
  _toast = null;
  _nav = null;
}
