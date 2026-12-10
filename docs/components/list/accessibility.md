# List accessibility

The base theme draws every `list` item as a native link in a native list, and a theme must keep that structure, the focus indicator and the contrast.

```block
"@type": ItemList
view: list
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    icon: bolt
    url: /speed/
```

```html
<ul class="list" role="list" aria-label="Features">
  <li>
    <a class="list-item" href="/speed/">
      <span class="list-item-leading-icon" aria-hidden="true">bolt</span>
      <span class="list-item-label-text">Fast</span>
      <span class="list-item-supporting-text">Static pages served from the edge.</span>
    </a>
  </li>
</ul>
```

The example follows Modern Web Guidance: native `<ul>` and `<a>`, a decorative icon hidden from assistive technology, and `role="list"` to keep list semantics in Safari when `list-style: none` is set.

## What Material 3 asks for

From Material 3's Accessibility tab:

- People must be able to navigate to and select an item.
- Don't rely on color alone to show a selection. Use two cues, such as a checkmark and a fill.
- An item's accessibility label is its label text followed by its supporting text.
- On the web, the container has the role "List box" with a label that describes the selection type, and the items have the role "Option" with the state Selected or Not selected.
- Swipe needs an alternative.

The keys Material 3 lists for a list:

| Key | Action |
| :--- | :--- |
| Tab | Moves focus to the first or last item, or out of the list |
| Down, Right | Moves to the next item, and wraps to the top |
| Up, Left | Moves to the previous item, and wraps to the bottom |
| Space, Enter | Selects an item that isn't selected yet |

## What the base theme guarantees

- **Structure:** a `ul` with `li` items, and one `a` per item when it has a `url`. The item's name is its label text and its supporting text.
- **Keyboard:** Tab and Shift+Tab move between linked items, and Enter follows a link. A native link needs no key handler.
- **Roles:** the "List box" and "Option" roles are for lists with selection. The `list` view stores no selection, so it uses native list and link semantics. The arrow-key movement above also belongs to selection lists.
- **Focus:** a visible focus indicator that uses `--mo-list-focus-indicator-color`, and never removes the browser's indicator without replacing it.
- **Icons:** decorative icons carry `aria-hidden="true"`. A leading `image` repeats what the label text says, so it has an empty `alt`.
- **Name:** each link's name is its visible text, so a writer should give links to different addresses different `name` values.

## What a theme must keep

- Contrast of at least 3:1 for the focus indicator against the container, and the contrast of the label and supporting text colors.
- A target of at least 48dp tall (Material 3, Specs tab), and never smaller than 24 by 24 CSS pixels.
- The DOM order as the reading order. Don't reorder items with CSS.
- State changes shown by more than color.
- The hover, focus and pressed state layers (Material 3, Accessibility tab: touch ripple and hover cursor).
