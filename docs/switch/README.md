### Switch

A switch component with a custom dispatch and destruction method, built on a checkbox input.

#### Init
Watching for all switch elements. No arguments are required.
```javascript
new Switch({}, true); // debug mode.
```

#### CSS Styles

You can customize the switch component by adding the following modifier classes to the main `UIsw` class:

*   **Color Themes:** `primary`, `danger`, `info`, `success`, `warning`
*   **Sizing:** `xsm`, `sm`, `lg` 
*   **Border Radius:** `r-0`, `r-1` (Round)

#### Events

*   **Trigger:** The event occurs when a mouse button is pressed or by using the left and right arrow keys.
*   **Event Name:** `ui-switch-change`
*   **Return Value:** `CustomEvent: { detail: true, bubbles: true }`

#### Methods

*   **`destroy()`:** Destroys the component instance, removing all event listeners. This is useful for cleanup in reactive frameworks like Vue.
    ```javascript
    const mySwitch = new Switch();
    // ...
    mySwitch.destroy();
    ```

#### Example
```html
  <div class="UIsw sm" role="switch" tabindex="0">
    <label class="UIsw-label" for="ch0" id="label-ch0">Label</label>
    <input type="checkbox" id="ch0" name="btn3" checked hidden>
    <span class="UIsw-slider"></span>
    <span class="UIsw-slider__on">on</span>
    <span class="UIsw-slider__off">off</span>
  </div>
```

#### Minimal Example
```html
    <div class="UIsw" role="switch" tabindex="0">
      <input type="checkbox" id="ch4" name="btn3" checked hidden>
      <span class="UIsw-slider"></span>
    </div>
```


<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/switch-UI.png" alt="Buttons" width="673">
</p>