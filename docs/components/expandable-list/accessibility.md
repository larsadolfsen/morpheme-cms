# Expandable list accessibility

The base theme draws an expandable list with native `<details>` and `<summary>` elements, and a theme must keep that structure, the focus indicator and the contrast.

```block
"@type": ItemList
view: expand
name: Questions
itemListElement:
  - name: Can I use my own domain?
    description: Yes. Add it in the site's settings and point its DNS to Morpheme.
```

```html
<section class="mo-expandable-list" aria-label="Questions">
  <details>
    <summary>Can I use my own domain?</summary>
    <p>Yes. Add it in the site's settings and point its DNS to Morpheme.</p>
  </details>
</section>
```

Material 3 has no Expandable list component, so this page builds on the accessibility guidance for Lists. A statement that Morpheme decided says "Morpheme's choice". See [Overview](overview.md#not-a-material-3-component).

## What Lists require

- People should be able to navigate to a list item with assistive technology.
- Use two visual cues to show that a list item is selected, like a leading checkmark and filled color.
- A list item's label text and supporting text are used for its accessibility label, and the label is typically the same as the label text and supporting text.
- Slots are not accessible by default. Make the target size at least 48x48dp.
- Lists have no role or state for expanding and collapsing a list item.

## Keyboard

The keyboard comes from the HTML element, and Morpheme's choice is that an expandable list has this keyboard:

| Key | Action |
| :--- | :--- |
| Tab | Moves focus to the next `<summary>`, a link in an open item, or out of the group |
| Enter or Space | Opens or closes the focused item |

An expandable list has no arrow-key navigation. For a list with one action in each item, the arrow keys move between items and wrap, and Space or Enter activates the focused item. Space and Enter apply to an expandable list, and the arrow keys don't: each `<summary>` is a separate Tab stop, and arrow-key movement would be added script that the element doesn't need.

## What the base theme guarantees

These statements about the target are Morpheme's choice:

- Each item is a native `<details>` with a `<summary>`, so the browser handles the keyboard and the open state without script.
- The `<summary>` text is the item's `name`, so a screen reader announces the name that people see.
- The group has the accessible name from the `ItemList`'s `name`, as an `aria-label` on the `<section>` that wraps the items.
- The leading `icon` and `image` in the `<summary>` have an empty `alt` or `aria-hidden`, because the `name` already names the item.
- The trailing icon is decorative and hidden from assistive technology, so it has no text for a screen reader to read.
- A link in an open item and the "Show all" link after the group are native links.

## What a theme must keep

- The `<details>` and `<summary>` elements. Don't replace them with `<div>` elements and script, and don't remove the `<summary>` marker without drawing the trailing icon.
- A visible focus indicator on every `<summary>` and link, with the color `--mo-list-focus-indicator-color` or a color with the same contrast.
- More than a color change between the closed and the open state. See [Guidelines](guidelines.md#for-theme-makers).
- Text and background colors that keep their contrast.
- A pointer target of at least 48x48dp for each `<summary>`. This is the rule for slots, and applying it here is inferred.
- Motion that stops when a person asks for less motion (the `prefers-reduced-motion` setting). This is Morpheme's choice, and Lists have no rule for it.

## Read more

- [Lists accessibility](https://m3.material.io/components/lists/accessibility) in Material Design 3: use cases, keyboard navigation, focus and labeling for list items.
- [Guidelines](guidelines.md#for-theme-makers): how a theme shows the open state.
- Modern Web Guidance, HTML guide, "Disclosures: Details and Summary": how to wrap an accordion in a `<section>` with an accessible name, why a link or button doesn't go directly in a `<summary>`, and the list semantics of a `<ul>`.
