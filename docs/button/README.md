#### Button (\<button>\</button>)
BButtons with a custom dispatch and destruction method.<br>
CSS styles
- danger primary danger info success warning
- sm lg
- g-0 g-1
- r-0 r-round
- expand between around
- disabled

##### Event
- The event occurs when a mouse button is pressed.
- event name `ui-button-change`<br>  
- return value `data-value="You_data"`<br>
return: `detail: Object { id: "b1", value: "You_data" }`
- Destroy all: `btn = new Button(); btn.destroy();` (for reactive components VUE)

```html
  <button data-value="You_data" id="b1" class="UIb danger lg r-0 g-1" type="button" aria-label="description">
    <span>Icon1</span>button<span>icon2</span>
  </button>
```

<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/button-UI.png" alt="Buttons" width="673">
</p>