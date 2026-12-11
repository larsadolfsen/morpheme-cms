# Button group accessibility

A button group's container is not focusable, and each button in it is a link that has its own name and takes focus.

```html
<div role="group" aria-label="Pages" class="mo-button-group mo-is-standard">
  <a class="mo-button mo-is-tonal" href="/get-started/">Get started</a>
  <a class="mo-button mo-is-tonal" href="/pricing/">Pricing</a>
  <a class="mo-button mo-is-tonal" href="/contact/">Contact</a>
</div>
```

This example is inferred and the markup is Morpheme's choice, because Material 3 gives no HTML. The kind of button, here `mo-is-tonal`, can be filled, tonal, outlined or text.

## What Material 3 asks for

People should be able to do the following with assistive technology:

- Navigate to and interact with each button in the group.
- Identify when buttons are selected.

- Each button in a group should have a minimum 48x48dp target.
- Extra small and small button groups have larger inner padding to ensure accessible targets. Avoid reducing the padding in these sizes.

## Focus and keyboard

- The button group container is not a focusable element. Initial focus should land on the first button in the group and then move to each button. It should not land on the container.
- "Use Tab to navigate to a button group, the arrow keys to navigate between each item in the group, and Space or Enter to select a focused button."

| Key            | What it does                                                        |
| :------------- | :------------------------------------------------------------------ |
| Tab            | Initial focus lands on the first button. Navigates between buttons. |
| Arrow keys     | Navigate between items. Navigate inside the component.              |
| Space or Enter | Selects a focused item. Activates a focused button.                 |

## Labels

The button group container doesn't need to be labeled. Label each button according to the button and icon button accessibility guidance.

## What a button group keeps

Morpheme's choice, from [Accessibility](../../foundations/accessibility.md):

- The text, container and outline colors of a button meet the WCAG 2.2 AA contrast minimums in every color scheme.
- Every control works with a keyboard and shows a visible focus indicator.
- Targets are at least 24 by 24 CSS pixels. A button grows its target out to the 48 by 48 minimum where there is room, and inside a group that area reaches at most halfway into the gap to the next button, so two buttons' targets never overlap.

Morpheme's choice for this view:

- The container has the `group` role and a name, and no tab stop.
- Each item is an `a` element with the `link` role, and its name is the item's `name`.
- Without a selection, every button is its own tab stop and the arrow keys don't move between buttons. With a selection (one, any number or exactly one), one button is in the tab order, and the arrow keys, Home and End move between the buttons. A toggle button reports its state with `aria-pressed`. The `buttons` view draws no selection.
- Enter follows a link, and Space scrolls the page, as it does on any link. This differs from Material 3 and is a deviation approved by the owner on 2026-12-11: see [Deviations from Material 3](specs.md#deviations-from-material-3).

## What a theme must keep

Morpheme's choice:

- Contrast of text, focus indicator and outline that meets WCAG 2.2 AA.
- A focus indicator on every button.
- A target of 48 by 48dp for each button, and the larger inner padding of the extra small and small sizes.
- A container that isn't a tab stop.

## Read more

- [Button groups accessibility](https://m3.material.io/components/button-groups/accessibility) in Material Design 3: use cases, focus, keyboard navigation and labeling.
