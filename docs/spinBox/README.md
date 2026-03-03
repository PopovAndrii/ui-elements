#### SpinBox (\<button>\<input>\</button>)
 This is a field with two buttons.
- The ability to set the minimum and maximum value
- The number of digits after the decimal point
- Accelerated increment when holding down the `Shift` key
- Setting the value directly in the field and increment using `arrows`
- Value validation
- Accessibility in accordance with the `A11Y` standard
- Colors (danger primary...) and markup (sm lg radius-none)
- Setting a custom CSS selector

CSS styles
- danger primary danger info success warning
- sm lg
- g-0 g-1
- r-0 r-round
- expand between around
- disabled

##### Event
- The event occurs when a mouse button is pressed.
- data-step="0" Means the absence of numbers after the decimal point (data-step="5" === 0.00000 )
- Each change in value triggers a custom event `ui-spinbox-change`
- Return: `CostomEvent: { detail: elementID, value: 0.1111, bubbles: true }`
- Destroy all: `spinBox = new SpinBox(); spinBox.destroy();` (for reactive components VUE)
- Debug mode: `new SpinBox({}, true)`

```html
  <div class="UIsp lg r-0" data-step="4" data-min="1" data-max="5" role="spinbutton" tabindex="0" aria-label="Numeric input">
    <button class="UIsp__btn" type="button" aria-label="Decrease value">
      <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M1 7h14v2H1" /></svg>
    </button>
    <input class="UIsp__input" id="elementID" type="text" value="" aria-label="Current value" inputmode="decimal">
    <button class="UIsp__btn" type="button" aria-label="Increase value">
      <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16"><path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" /></svg>
    </button>
  </div>
```

<p align="center">
  <img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/spinBox-UI.png" alt="SpinBox Preview" width="673">
</p>