# List accessibility

A `list` is drawn as a native list, with each item that has a `url` as a native link, and a theme must keep that structure, the focus indicator and the contrast.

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
<ul class="mo-list mo-is-not-prose mo-block-list">
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/speed/">
      <span class="mo-list__item-leading mo-list__item-leading-icon">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Fast</span>
        <span class="mo-list__item-supporting">Static pages served from the edge.</span>
      </span>
      <span class="mo-list__item-trailing">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
    </a>
  </li>
</ul>
```

The example uses a native `<ul>` and `<a>`, and icons hidden from assistive technology. The `svg` content is the icon's paths, left out here.

## What Material 3 asks for

- People should be able to navigate to a list item and select it.
- Don't rely on color alone to show a selection. Use two cues, such as a checkmark and a fill.
- The accessibility label for a list item is typically the same as the label text and supporting text. Some labels, roles and states depend on the platform.
- For single-select and multi-select lists on the web, the container role is "List box" with a label that describes the selection type, and the item role is "Option".
- If a list isn't selectable, the label text is read out without a role.
- When hovered, the hover state is the visual cue that an item is interactive. When a person taps an item, a touch ripple gives the feedback.
- A list item that can be swiped needs another way to reach the actions the swipe hides, such as a more icon. The alternative can be a single tap, a double tap, a long press or another single-point interaction.

For a single-action list, after an element is focused, a person should be able to navigate within the list using arrow keys. All list items must be able to be activated using the Space or Enter key. These keys apply:

| Key | Action |
| :--- | :--- |
| Tab | To move focus to the first list item, last list item, or outside of the list component |
| Down and right arrow keys | Moves to the next element in the list; if the focused element is the last in the list, it wraps back to the top of the list |
| Up and left arrow keys | Moves to the previous element in the list; if the focused element is the first in the list, it wraps back to the bottom of the list |
| Space or Enter | To select a list item not yet selected |

## What a list keeps

These are Morpheme's statements about the `list` view.

- **Structure:** a `ul` with `li` items, and one `a` per item when it has a `url`. The item's `name` is its label text and its `description` its supporting text, and both sit inside the link, so together they are the item's accessibility label.
- **Single-action list:** a `list` whose items have a `url` is a single-action list. Tab moves focus to each link in turn, and Enter follows the link. Space scrolls the page, as it does on any link. This differs from Material 3 and is a deviation approved by the owner on 2026-12-11: see [Deviations from Material 3](specs.md#deviations-from-material-3). The items stay native links.
- **Plain list:** a `list` without `url`s isn't interactive and gets no key handling.
- **Roles:** the `list` view draws no selection, so it adds no "List box" or "Option" role. It uses the native list and link roles.
- **Focus:** a visible focus indicator that uses `--mo-list-focus-indicator-color`, and never removes the browser's indicator without replacing it.
- **Icons:** decorative icons carry `aria-hidden="true"`. A leading `image` repeats what the label text says, so it has an empty `alt` unless the writer describes it.
- **Name:** each link's name is its visible text, so a writer should give links to different addresses different `name` values.

## What a theme must keep

These are Morpheme's rules.

- Contrast of at least 3:1 for the focus indicator against the container, and the contrast of the label and supporting text colors.
- A target of at least 48dp tall, and never smaller than 24 by 24 CSS pixels.
- The DOM order as the reading order. Don't reorder items with CSS.
- State changes shown by more than color.
- A touch ripple when a person taps an item and a hover cue that shows the item is interactive.

## Read more

- [Specs](specs.md): the focus indicator token and the deviation on the Space key.
- [Lists accessibility](https://m3.material.io/components/lists/accessibility) in Material Design 3: labeling, focus and keyboard navigation for lists.
- [Lists specs](https://m3.material.io/components/lists/specs) in Material Design 3: touch target size.
