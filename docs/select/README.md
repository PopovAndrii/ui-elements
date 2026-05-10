#### Select UI

The Select component includes:
* custom dispatch
* destruction method
* dynamically setting a list item 
* search the list
* keyboard controls

#### Init
Watching for all select elements. No arguments are required.
```javascript

// For You style
const customCSS = {
      idPrefix: "UI-option-",
      main: "UIselect",
      selected: "UIselect-selected",
      arrow: "UIselect-arrow",
      optionsList: "UIselect-options",
      search: "UIselect-options__search",
      items: "UIselect-options__items",
      flash: "UIFlash", // Visual highlighting during dynamic element change
      excludedItems: ["divider", "test"],
    }

new Select(customCSS, true); // debug mode.
```

#### Events (custom dispatch)
*   **Trigger:** The event occurs when a mouse button is pressed or when the up and down arrow keys are used.
*   **Event Name:** `ui-select-change`
*   **Return Value:** `Object { id: "mySelect", value: "name" }`

#### Destruction method
Destroys the component instance, removing all event listeners. This is useful for cleanup in reactive frameworks like Vue.

```javascript
const sl = new Select();
// ...
sl.destroy();
```

#### Set state
```javascript
const sl = new Select();
const select = document.getElementById('mySelect') as HTMLElement;
// HTMLElement, string | number data-value="name"
sw.setValue(select, "name"); 
```

#### Example
```html
  <div class="UIselect" id="mySelect" tabindex="0" role="listbox" aria-haspopup="listbox">
    <span class="UIselect-selected">Select an option</span>
    <input type="hidden" name="myId2">
    <ul class="UIselect-options" hidden>
      <li class="UIselect-options__search" role="search">
        <input type="text" value="" aria-label="Search options">
      </li>
      <li class="UIselect-options__items" aria-hidden="true">
        <ul role="group">
          <li role="option" data-value="1">Option 1</li>
          <li role="option" data-value="2">Option 2</li>
          <li role="option" data-value="3">Option 3</li>
          <li role="presentation" class="divider" aria-hidden="true"></li>
          <li role="option" data-value="name">Option 4</li>
          <li role="option" data-value="4">Option 5</li>
        </ul>
      </li>
    </ul>
  </div>
```

##### Search
```UIselect-options__search``` may be excluded


```html
  <div class="UIselect" id="mySelect" tabindex="0" role="listbox">
    <span class="UIselect-selected">Select</span>
    <input type="hidden" name="">
    <ul class="UIselect-options" hidden>
      <li class="UIselect-options__items" aria-hidden="true">
        <ul role="group">
          <li role="option" data-value="1">Option 1</li>
          <li role="option" data-value="2">Option 2</li>
        </ul>
      </li>
    </ul>
  </div>
```

##### How to use (SPA)
```js
  let sl = new Select();

  const select = document.getElementById('mySelect') as HTMLElement;
  select?.addEventListener('ui-select-change', (e) => {
    const value = e.detail?.value;
    console.log('Value:', value);
  });

  // Setting a specific value
  sw.setValue(select, "name");

  // For SPA applications and dynamic value substitution
  sl.destroy();
  // After destroy
  sl = new Select();
```

<p align="center">
<img src="https://gitlab.com/AndreyPopov/ui-elements/-/raw/main/docs/images/select-UI.png" alt="Switch Preview" width="700">
</p>