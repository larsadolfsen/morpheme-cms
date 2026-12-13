# Tonal button

A tonal button, with `componentType: FilledTonalButton`, is a button on a container in the secondary container color

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `FilledTonalButton` |
| Class | `mo-button` `mo-is-tonal` |
| Tokens | `--mo-comp-button-tonal-*` |

## Example

A tonal button in an `item`'s `potentialAction`, as JSON:

```json
{
  "@type": "Thing",
  "name": "Pro",
  "potentialAction": [
    {
      "name": "Buy Pro",
      "target": "/buy/pro/",
      "componentType": "FilledTonalButton"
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
<a class="mo-button mo-is-tonal" href="/buy/pro/">Buy Pro</a>
```

## Tokens

To change the tonal button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.button.tonal.json`.

```css
:root {
  --mo-comp-button-tonal-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-button-tonal-unselected-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-button-tonal-selected-container-color: var(--mo-sys-color-secondary);
  --mo-comp-button-tonal-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-button-tonal-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-button-tonal-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-label-text-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-icon-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-tonal-disabled-container-opacity: 0.1;
  --mo-comp-button-tonal-disabled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-button-tonal-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-tonal-disabled-label-text-opacity: 0.38;
  --mo-comp-button-tonal-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-tonal-disabled-icon-opacity: 0.38;
  --mo-comp-button-tonal-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-hovered-state-layer-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-button-tonal-hovered-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-button-tonal-hovered-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-hovered-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-hovered-label-text-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-hovered-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-hovered-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-hovered-icon-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-focused-state-layer-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-button-tonal-focused-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-button-tonal-focused-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-focused-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-focused-label-text-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-focused-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-focused-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-focused-icon-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-pressed-state-layer-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-button-tonal-pressed-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-button-tonal-pressed-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-pressed-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-pressed-label-text-color: var(--mo-sys-color-on-secondary);
  --mo-comp-button-tonal-pressed-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-unselected-pressed-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-button-tonal-selected-pressed-icon-color: var(--mo-sys-color-on-secondary);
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
