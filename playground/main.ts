import "../src/scss/style.scss";
import { SpinBox } from "../src/SpinBox.ts";
import { Switch } from "../src/Switch.ts";

new SpinBox({
  main: "UIsp",
  btn: "UIsp__btn",
  input: "UIsp__input",
  disabledBtn: "disabled",
});

new Switch({ main: "UIswitch", label: "UIswitch-label" });
