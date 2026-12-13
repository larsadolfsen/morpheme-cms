# Outlined button

An outlined button, with `componentType: OutlinedButton`, is a button with an outline and no container, for a secondary action

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `OutlinedButton` |
| Class | `mo-button` `mo-is-outlined` |
| Tokens | `--mo-comp-button-outlined-*` |

## Example

An outlined button in an `item`'s `potentialAction`, as JSON:

```json
{
  "@type": "Thing",
  "name": "Pro",
  "potentialAction": [
    {
      "name": "Buy Pro",
      "target": "/buy/pro/",
      "componentType": "OutlinedButton"
    }
  ]
}
```

## Stored data

- **Action:** each button is one action in `potentialAction`, with its label in `name`, the address it links to in `target`, and its variant in `componentType`
- **Button group:** the same `componentType` on a `ListItem` shows that entry as a button in a [button group](../button-group/overview.md)

## HTML

The site renders it as this HTML:

```html
<a class="mo-button mo-is-outlined" href="/buy/pro/">Buy Pro</a>
```

## Tokens

To change the outlined button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.button.outlined.json`.

```css
:root {
  --mo-comp-button-outlined-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-button-outlined-selected-container-color: var(--mo-sys-color-inverse-surface);
  --mo-comp-button-outlined-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-label-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-disabled-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-button-outlined-unselected-disabled-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-button-outlined-selected-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-outlined-disabled-container-opacity: 0.1;
  --mo-comp-button-outlined-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-outlined-disabled-label-text-opacity: 0.38;
  --mo-comp-button-outlined-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-outlined-disabled-icon-opacity: 0.38;
  --mo-comp-button-outlined-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-hovered-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-button-outlined-hovered-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-button-outlined-unselected-hovered-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-button-outlined-hovered-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-hovered-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-hovered-label-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-hovered-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-focused-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-button-outlined-focused-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-button-outlined-unselected-focused-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-button-outlined-focused-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-focused-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-focused-label-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-focused-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-pressed-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-button-outlined-pressed-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-button-outlined-unselected-pressed-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-button-outlined-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-pressed-label-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-button-outlined-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-unselected-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-outlined-selected-pressed-icon-color: var(--mo-sys-color-inverse-on-surface);
}
```

## Read more

- [Button](overview.md), for where Morpheme uses it, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/buttons/specs) and [Guidelines](https://m3.material.io/components/buttons/guidelines) of buttons in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
