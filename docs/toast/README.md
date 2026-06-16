### Toast

An imperative toast/notification manager. Unlike the other components there is **no markup to
scan** — toasts are created on demand from JS, so `Toast` is a manager-emitter (no
`scan()` / `observe()` / `setValue()`). It keeps the rest of the library's conventions:
`getToastManager` factory, `destroy()` lifecycle, `--c-*` theme tokens, `AbortController`-scoped
listeners. Includes:

- Six stacking positions (corners + top/bottom center)
- Auto-dismiss with a configurable duration, or sticky (`duration: false`)
- **Pause on hover/focus** — the auto-dismiss timer pauses while the pointer or keyboard focus is on the toast, and restarts when it leaves
- XSS-safe by default — `textContent`, with an opt-in `html` flag
- De-duplication / update in place by `id`
- `maxVisible` cap (oldest dismissed first)
- Color variants via the shared modifier classes
- Lazily-created container, removed when the last toast leaves
- Bubbling `ui-toast-show` / `ui-toast-dismiss` events
- Accessible (`role="alert"` / `role="status"` per type, inside a labelled region)

#### Init

```javascript
import { Toast } from "@popovandrii/ui-elements";
import "@popovandrii/ui-elements/style.css";

const toast = new Toast(); // defaults: top-right, 4000ms, unlimited

toast.show("Saved");                 // returns a toast id (string)
toast.success("Profile updated");    // sugar — type: "success"
```

`new Toast(config?)` — the optional `config` (`ToastManagerConfig`):

| Option | Type | Default | Description |
|---|---|---|---|
| `position` | `'top-right' \| 'top-left' \| 'bottom-right' \| 'bottom-left' \| 'top-center' \| 'bottom-center'` | `'top-right'` | Which corner/edge the stack pins to. |
| `maxVisible` | `number` | `0` | Cap on live toasts; the oldest are dismissed first. `0` = unlimited. |
| `duration` | `number \| false` | `4000` | Default lifetime in ms for toasts that don't pass their own `duration`. `false` = sticky by default. |
| `root` | `HTMLElement` | `document.body` | Host element the lazy container is appended to (parity with other components' `root`). |

> One manager owns one container in one position. To show toasts in several positions at once,
> create one `Toast` per position.

#### Show

`show(message, options?)` adds a toast and returns its **id**. Passing an existing `id` (or
re-using one from a previous call) **updates that toast in place** and restarts its timer
instead of stacking a duplicate.

```javascript
const id = toast.show("Upload finished", { type: "success", duration: 6000 });

// later — update the same toast instead of adding a new one:
toast.show("Upload verified", { id, type: "primary" });
```

`options` (`ToastOptions`):

| Option | Type | Default | Description |
|---|---|---|---|
| `type` | `'default' \| 'danger' \| 'info' \| 'success' \| 'primary' \| 'warning'` | `'default'` | Color/role variant. |
| `duration` | `number \| false` | manager's `duration` (`4000`) | Auto-dismiss delay in ms. `false` = sticky (manual close only). |
| `html` | `boolean` | `false` | When `true`, `message` is parsed as HTML. Default `false` → `textContent` (XSS-safe). |
| `closable` | `boolean` | `true` | Render the **×** close button. |
| `timestamp` | `boolean` | `true` for sticky, else `false` | Show a creation timestamp. An explicit value wins. |
| `id` | `string` | auto | Stable id for de-duplication / update in place. |

##### Sugar methods

Each maps to `show()` with a fixed `type` and returns the toast id:

```javascript
toast.success("Saved");
toast.danger("Something went wrong");
toast.info("New update available");
toast.warning("Session expires soon");
toast.primary("Welcome back");
```

##### Sticky / manual-close

```javascript
toast.show("Stays until closed", { duration: false });                    // sticky + timestamp
toast.show("Manual close only", { duration: false, timestamp: false });   // sticky, no timestamp
```

##### Safe vs HTML content

```javascript
toast.show("<b>not bold</b>");                       // rendered as literal text (safe)
toast.show("<b>bold</b>", { html: true });           // opt-in HTML — only for trusted content
```

#### Pause on hover/focus

Toasts with a finite duration pause their auto-dismiss timer while the pointer is over them
(`mouseenter`) or keyboard focus is inside (`focusin`), and restart the timer from the full
duration once it leaves (`mouseleave` / `focusout`). Sticky toasts have no timer, so this is a
no-op for them. No configuration needed.

> On touch devices there is no hover, so the timer isn't paused by a tap — dismiss via the
> **×** button (works on tap). `:hover` styling likewise doesn't apply on touch by design.

#### Dismiss / clear

```javascript
toast.dismiss(id); // animate out and remove a single toast (no-op for an unknown id)
toast.clear();     // dismiss every live toast
```

#### Events

Each toast bubbles a `CustomEvent` whose `detail` is `{ id }`:

| Event name | Fired when |
|---|---|
| `ui-toast-show` | a toast is created |
| `ui-toast-dismiss` | a toast starts dismissing (timer, close button, `dismiss()` or `clear()`) |

```javascript
document.addEventListener("ui-toast-dismiss", (e) => {
  console.log(e.detail.id); // the dismissed toast's id
});
```

#### CSS Styles

- **Base class:** `UItoast` (container: `UItoast-container`, with `--<position>` modifier)
- **Color variants:** `danger`, `info`, `primary`, `success`, `warning` (no class = neutral default)
- **Border radius:** inherits the shared `$border-radius` token

Toasts respect `prefers-reduced-motion`: the slide/scale is dropped in favour of a plain fade.

#### Destroy

`destroy()` is teardown: it aborts the close-button/hover listeners, clears all timers, removes
every toast node and the container immediately (no exit animation), and recreates its
`AbortController` so the **same instance is reusable** afterwards.

```javascript
const toast = new Toast();
toast.destroy(); // everything removed; calling show() again rebuilds the container
```

#### Singleton factory

For a single shared manager per page, use the factory instead of `new`:

```javascript
import { getToastManager, resetManagers } from "@popovandrii/ui-elements";

getToastManager({ position: "bottom-center" }).success("Done"); // first call configures
resetManagers();                                                // drops the cached singletons (calls destroy())
```

The first call configures the manager (same argument as the constructor); later calls return
that same instance and ignore their arguments.

#### Example

```javascript
import { Toast } from "@popovandrii/ui-elements";

const toast = new Toast({ position: "bottom-right", maxVisible: 5, duration: 5000 });

document.getElementById("save").addEventListener("click", async () => {
  try {
    await save();
    toast.success("Changes saved");
  } catch (err) {
    toast.danger(`Save failed: ${err.message}`, { duration: false }); // sticky on error
  }
});
```
