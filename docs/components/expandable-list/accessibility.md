# Expandable list accessibility

An expandable list is drawn with native `<details>` and `<summary>` elements, which give it its structure and its focus indicator.

```block
"@type": ItemList
view: expand
variant: standard
name: Questions
itemListElement:
  - name: Can I use my own domain?
    description: Yes. Add it in the site's settings and point its DNS to Morpheme.
```

```html
<ul class="mo-list mo-is-not-prose mo-list__expand mo-block-accordion">
  <li>
    <details class="mo-list__item-expand" name="expand-0">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Can I use my own domain?</span>
        </span>
        <span class="mo-list__item-expand-icon" aria-hidden="true"><svg></svg></span>
      </summary>
      <div class="mo-list__item-expand-body">
        <div class="mo-block-accordion__answer">
          <p>Yes. Add it in the site's settings and point its DNS to Morpheme.</p>
        </div>
      </div>
    </details>
  </li>
</ul>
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

## What an expandable list keeps

These statements about the target are Morpheme's choice:

- Each item is a native `<details>` with a `<summary>`, so the browser handles the keyboard and the open state without script.
- The `<summary>` text is the item's `name`, so a screen reader announces the name that people see.
- The trailing icon has `aria-hidden="true"`, so it has no text for a screen reader to read.
- The Read more button in an open item is a native link.
- A visible focus indicator shows on the focused `<summary>`.

## What to keep

- The `<details>` and `<summary>` elements. Don't replace them with `<div>` elements and script, and don't remove the `<summary>` marker without drawing the trailing icon.
- A visible focus indicator on every `<summary>` and link.
- More than a color change between the closed and the open state. See [Guidelines](guidelines.md#for-theme-makers).
- Text and background colors that keep their contrast.
- A pointer target of at least 48x48dp for each `<summary>`. This is the rule for slots, and applying it here is inferred.
- Motion that stops when a person asks for less motion (the `prefers-reduced-motion` setting). This is Morpheme's choice, and Lists have no rule for it. The opening and closing glide runs only when a person hasn't asked for less motion.

## Read more

- [Lists accessibility](https://m3.material.io/components/lists/accessibility) in Material Design 3: use cases, keyboard navigation, focus and labeling for list items.
- [Guidelines](guidelines.md#for-theme-makers): how to show the open state.
- Modern Web Guidance, HTML guide, "Disclosures: Details and Summary": how to wrap an accordion in a `<section>` with an accessible name, why a link or button doesn't go directly in a `<summary>`, and the list semantics of a `<ul>`.
