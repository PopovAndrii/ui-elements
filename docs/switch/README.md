#### Switch (\<div>\</div>)
BButtons with a custom dispatch and destruction method.<br>
CSS styles
- danger primary danger info success warning
- xsm sm lg
- g-0 g-1
- r-0 r-1 (Round: UIsw)

##### Event
- The event occurs when a mouse button or left and right arrow keys are pressed.
- event name `ui-switch-change`<br>  
- return: `CostomEvent: { detail: true, bubbles: true }`
- Destroy all: `switch = new Switch(); switch.destroy();` (for reactive components VUE)

```html
  <div class="UIsw" role="switch" tabindex="0">
    <label class="UIsw-label" for="ch0" id="label-ch0">Label</label>
    <input type="checkbox" id="ch0" name="btn3" checked hidden>
    <span class="UIsw-slider"></span>
    <span class="UIsw-slider__on">on</span>
    <span class="UIsw-slider__off">off</span>
  </div>
```

<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/switch-UI.png" alt="Buttons" width="673">
</p>