### Switch

The switch component is input(checkbox) based and includes:
* custom dispatch
* destruction method
* set status (on/off) (true/false)
* toggle label
* keyboard controls
* disabled status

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

#### Events (custom dispatch)

*   **Trigger:** The event occurs when a mouse button is pressed or by using the left and right arrow keys.
*   **Event Name:** `ui-switch-change`
*   **Return Value:** `Object { id: "idSwitchElement", value: "false" }`

#### Destruction method

Destroys the component instance, removing all event listeners. This is useful for cleanup in reactive frameworks like Vue.

    ```javascript
    const sw = new Switch();
    // ...
    sw.destroy();
    ```

#### Set state

```javascript
const sw = new Switch();

sw.setValue("idSwitchElement", true);
// or
sw.setValue("idSwitchElement", false);
```

#### Example
```html
  <div class="UIsw sm" role="switch" tabindex="0">
    <label class="UIsw-label" for="idSwitchElement" id="label-idSwitchElement">Label</label>
    <input type="checkbox" id="idSwitchElement" name="btn3" checked hidden>
    <span class="UIsw-slider"></span>
    <span class="UIsw-slider__on">on</span>
    <span class="UIsw-slider__off">off</span>
  </div>
```

#### Minimal Example
```html
    <div class="UIsw" role="switch" tabindex="0">
      <input type="checkbox" id="idSwitchElement" name="btn3" checked hidden>
      <span class="UIsw-slider"></span>
    </div>
```


<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/switch-UI.png" alt="Buttons" width="673">
</p>