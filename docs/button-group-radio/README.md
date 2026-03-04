#### Button-Group (radio button)
Radio buttons in the form of standard buttons.
- switching is done using arrow keys.
- Enter selects a radio button.
- accessibility in accordance with the `A11Y` standard
- colors (danger primary...) and markup (sm lg radius-none)
- setting a custom CSS selector

##### Event
- The event occurs when a click and the Enter key are pressed.
- event name `ui-button-group-change`
return: `detail: Object { id: "id_button", value: "on" }`
- Element with property `checked` get custom event automatically (refresh page...)

```html
<div class="UIbg danger lg" role="group" aria-label="Large radio group">
  <input type="radio" class="UIbg-input" name="btnradio2" value="btncheck5" id="btncheck5">
  <label class="UIbg-btn" for="btncheck5">LG radio 1</label>

  <input type="radio" class="UIbg-input" name="btnradio2" id="btncheck6">
  <label class="UIbg-btn" for="btncheck6">LG radio 2</label>

  <input type="radio" class="UIbg-input" name="btnradio2" id="btncheck7">
  <label class="UIbg-btn" for="btncheck7">LG radio 3</label>

  <input type="radio" class="UIbg-input" name="btnradio2" id="btncheck8" disabled>
  <label class="UIbg-btn" for="btncheck8">LG radio 4</label>
</div>
```

Additional styles
- size: lg sm `class="UIbg lg"`
- `vertical` position
- `border` around the radio group
- colors: `danger` `info` `success` `primary` `warning`
- radius: `r-0` `r-round`
- gap: If gap == `g-0` then you get a horizontal bar. Gap `g-1` == 1rem

Aattributes: <br>
attributes are needed only for the main block and are installed automatically <br>
`role="group" aria-label="Large radio group"`

<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/button-group-UI.png" alt="Button group radio" width="673">
</p>