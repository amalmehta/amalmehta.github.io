# Saved for later: ease.js

## Cut 2026-12-31: the Describe buttons switch

```js
  const describe = make("Describe buttons", root.hasAttribute("data-describe"), b => {
    const on = b.getAttribute("aria-pressed") !== "true";
    keep("describe", on ? "on" : null);
    b.setAttribute("aria-pressed", String(on));
    on ? root.setAttribute("data-describe", "") : root.removeAttribute("data-describe");
  });
```
