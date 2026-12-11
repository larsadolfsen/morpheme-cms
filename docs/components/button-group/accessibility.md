# Button group accessibility

A button group's container is not focusable and needs no label, and each button in it is a link that has its own name and takes focus.

```html
<div class="mo-standard-button-group">
  <a class="mo-filled-tonal-button" href="/get-started/">Get started</a>
  <a class="mo-filled-tonal-button" href="/pricing/">Pricing</a>
  <a class="mo-filled-tonal-button" href="/contact/">Contact</a>
</div>
```

The tabs print no HTML, so this example is inferred from them: Morpheme's own markup. The button style, here `mo-filled-tonal-button`, is the base theme's choice.

Each section says which part of the [Accessibility tab on m3.material.io](https://m3.material.io/components/button-groups/accessibility) it comes from. A statement marked Morpheme is Morpheme's own, not the tab's.

## What Material 3 asks for

From **Use cases**: people should be able to do the following with assistive technology:

- Navigate to and interact with each button in the group.
- Identify when buttons are selected.

From **Interaction & style**:

- Each button in a group should have a minimum 48x48dp target.
- Extra small and small button groups have larger inner padding to ensure accessible targets. Avoid reducing the padding in these sizes.

## Focus and keyboard

From **Interaction & style**, "Initial focus", and **Keyboard navigation**:

- The button group container is not a focusable element. Initial focus should land on the first button in the group and then move to each button. It should not land on the container.
- "Use Tab to navigate to a button group, the arrow keys to navigate between each item in the group, and Space or Enter to select a focused button."

| Key | What the tab says it does |
| :--- | :--- |
| Tab | Initial focus lands on the first button. The Keyboard navigation table says: navigate between buttons. |
| Arrow keys | Navigate between items. The Keyboard navigation table says: navigate inside the component. |
| Space or Enter | Selects a focused item. The Keyboard navigation table says: activate a focused button. |

## Labels

From **Labeling elements**: the button group container doesn't need to be labeled. Label each button according to the button and icon button accessibility guidance.

## What the base theme guarantees

Morpheme's own guarantees, from [Accessibility](../../foundations/accessibility.md), not from the tab:

- The base theme meets WCAG 2.2 AA, so the text, container and outline colors of a button meet the contrast minimums in every color scheme.
- Every control works with a keyboard and shows a visible focus indicator.
- Targets are at least 24 by 24 CSS pixels.

Morpheme's own guarantees for this view:

- The container is a plain element with no role and no tab stop. It has no label unless the list has a `name`, which is then its accessible name. The tab says the container doesn't need one.
- Each item is an `a` element with the `link` role, and its name is the item's `name`.
- The keys above are the target: Tab lands on the first button, the arrow keys move between the buttons, and Enter follows the link. Space scrolls the page, as it does on any link. This differs from the tab and is a deviation approved by the owner on 2026-12-11: see [Deviations from Material 3](specs.md#deviations-from-material-3).

## What a theme must keep

Morpheme's own rules:

- The same contrast of text, focus indicator and outline as the base theme.
- A focus indicator on every button.
- A target of 48 by 48dp for each button, and the larger inner padding of the extra small and small sizes (Material 3, Accessibility tab).
- A container that isn't a tab stop.
