# Split button

A split button has a main action, and beside it a menu of other actions for the same thing

- Use a split button for one main action that has other ways to do it
- One main action, plus a menu of other actions like it
- Four colors, as for a button: filled, tonal, elevated, outlined
- Only the editor's parts gallery shows it. A theme or an app can use it

## When to use a split button

1. Use a split button when one action is the usual choice and the others are alternatives, such as Publish and Schedule
2. Use a [button](../button/overview.md) for one action
3. Use a [button group](../button-group/overview.md) for actions that are equal
4. Use a [menu](../menu/overview.md) when no action is the usual choice

## Anatomy

A split button has two buttons that sit together, and a menu.

| Part | Shown as |
| :--- | :--- |
| Leading button | The main action, with a label |
| Trailing button | An icon button that opens the menu |
| Menu | The other actions, each with a label |

## Example

A split button that publishes a page:

```html
<div class="mo-split-button">
  <button type="button" class="mo-button mo-button--filled mo-split-button__leading">Publish</button>
  <button type="button" class="mo-button mo-button--filled mo-split-button__trailing" aria-label="More ways to publish" aria-expanded="false" aria-controls="publish-menu">
    <svg aria-hidden="true">…</svg>
  </button>
  <ul id="publish-menu" class="mo-menu mo-split-button__menu" role="menu" aria-label="More ways to publish" hidden>
    <li role="none"><button type="button" class="mo-menu__item" role="menuitem">Schedule</button></li>
  </ul>
</div>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/split-button/overview), [Specs](https://m3.material.io/components/split-button/specs), [Guidelines](https://m3.material.io/components/split-button/guidelines), and [Accessibility](https://m3.material.io/components/split-button/accessibility) of split buttons in Material 3

## What's missing

None.

## Open questions

None.
