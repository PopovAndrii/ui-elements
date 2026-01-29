#### SpinBox (\<button>\<input>\</button>)
 This is a field with two buttons.<br> 
- the ability to set the minimum and maximum value
- the number of digits after the decimal point
- accelerated increment when holding down the `Shift` key
- setting the value directly in the field and increment using `arrows`
- value validation
- accessibility in accordance with the `A11Y` standard
- colors (danger primary...) and markup (sm lg radius-none)
- setting a custom CSS selector<br>

CSS styles
- danger primary danger info success warning
- sm lg
- g-0 g-1
- r-0 r-round
- expand between around
- disabled

##### Event
- The event occurs when a mouse button is pressed.
- event name `ui-spinbox-change`<br>  
- return: `CostomEvent: { detail: 0.00001, bubbles: true }`
- Destroy all: `btn = new Button(); btn.destroy();` (for reactive components VUE)

```html
  <div class="UIsp lg r-0" data-step="4" data-min="1" data-max="5" role="spinbutton" tabindex="0"
    aria-label="Numeric input">
    <button class="UIsp__btn" type="button" aria-label="Decrease value">
      <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
        <path d="M1 7h14v2H1" />
      </svg>
    </button>
    <input class="UIsp__input" id="spin5-1" type="text" value="" aria-label="Current value" inputmode="decimal">
    <button class="UIsp__btn" type="button" aria-label="Increase value">
      <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
        <path d="M9 1v6h6v2H9v6H7V9H1V7h6V1" />
      </svg>
    </button>
  </div>
```

<p align="center">
  <img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/spinBox-UI.png" alt="SpinBox Preview" width="673">
</p>