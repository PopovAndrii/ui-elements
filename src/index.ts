export { SpinBox } from "./SpinBox";
export { Switch } from "./Switch";
export { Select } from "./Select";
export { ButtonGroup } from "./ButtonGroup";
export { Button } from "./Button";
export { initQuestionTooltips } from "./questionLabel";

import { SpinBox } from "./SpinBox";
import { Switch } from "./Switch";
import { Select } from "./Select";
import { Button } from "./Button";
import { ButtonGroup } from "./ButtonGroup";

/**
 * Lazy per-type singleton factories.
 *
 * Return one shared manager per type for the whole page, so consumers don't
 * have to hold their own single instance. The first call configures the
 * manager (selectors / debug / options); later calls return the same instance
 * and ignore their arguments. Call `destroy()` then `resetManagers()` to
 * rebuild with different options.
 */
let _button: Button | null = null;
let _select: Select | null = null;
let _spinBox: SpinBox | null = null;
let _switch: Switch | null = null;
let _buttonGroup: ButtonGroup | null = null;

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

/** Drop the cached singletons so the next getXManager() builds a fresh one. */
export function resetManagers(): void {
  _button = null;
  _select = null;
  _spinBox = null;
  _switch = null;
  _buttonGroup = null;
}
