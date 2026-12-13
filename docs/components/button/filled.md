# Filled button

A filled button, with `componentType: FilledButton`, is a button on a container in the primary color, for the most important action

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `FilledButton` |
| Class | `mo-button` |
| Tokens | `--mo-comp-button-filled-*` |

## Example

A filled button in an `item`'s `potentialAction`, as JSON:

```json
{
  "@type": "Thing",
  "name": "Pro",
  "potentialAction": [
    {
      "name": "Buy Pro",
      "target": "/buy/pro/",
      "componentType": "FilledButton"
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
<a class="mo-button" href="/buy/pro/">Buy Pro</a>
```

## Tokens

To change the filled button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.button.filled.json`.

```css
:root {
  --mo-comp-button-filled-container-color: var(--mo-sys-color-primary);
  --mo-comp-button-filled-unselected-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-button-filled-selected-container-color: var(--mo-sys-color-primary);
  --mo-comp-button-filled-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-button-filled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-button-filled-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-filled-disabled-container-opacity: 0.1;
  --mo-comp-button-filled-disabled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-button-filled-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-filled-disabled-label-text-opacity: 0.38;
  --mo-comp-button-filled-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-filled-disabled-icon-opacity: 0.38;
  --mo-comp-button-filled-hovered-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-hovered-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-button-filled-hovered-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-button-filled-hovered-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-hovered-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-hovered-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-hovered-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-hovered-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-focused-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-focused-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-button-filled-focused-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-button-filled-focused-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-focused-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-focused-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-focused-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-focused-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-button-filled-pressed-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-button-filled-pressed-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-pressed-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-pressed-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-filled-unselected-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-button-filled-selected-pressed-icon-color: var(--mo-sys-color-on-primary);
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
