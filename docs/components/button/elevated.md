# Elevated button

An elevated button, with `componentType: ElevatedButton`, is a button on a tonal container with a shadow

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `ElevatedButton` |
| Class | `mo-button` `mo-is-elevated` |
| Tokens | `--mo-comp-button-elevated-*` |

## Example

An elevated button in an `item`'s `potentialAction`, as JSON:

```json
{
  "@type": "Thing",
  "name": "Pro",
  "potentialAction": [
    {
      "name": "Buy Pro",
      "target": "/buy/pro/",
      "componentType": "ElevatedButton"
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
<a class="mo-button mo-is-elevated" href="/buy/pro/">Buy Pro</a>
```

## Tokens

To change the elevated button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.button.elevated.json`.

```css
:root {
  --mo-comp-button-elevated-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-button-elevated-unselected-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-button-elevated-selected-container-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-button-elevated-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-button-elevated-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-elevated-disabled-container-opacity: 0.1;
  --mo-comp-button-elevated-disabled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-button-elevated-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-elevated-disabled-label-text-opacity: 0.38;
  --mo-comp-button-elevated-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-elevated-disabled-icon-opacity: 0.38;
  --mo-comp-button-elevated-hovered-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-hovered-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-hovered-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-button-elevated-hovered-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-button-elevated-hovered-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-hovered-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-hovered-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-hovered-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-hovered-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-hovered-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-focused-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-focused-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-focused-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-button-elevated-focused-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-button-elevated-focused-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-focused-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-focused-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-focused-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-focused-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-focused-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-button-elevated-pressed-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-button-elevated-pressed-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-pressed-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-pressed-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-button-elevated-pressed-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-unselected-pressed-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-elevated-selected-pressed-icon-color: var(--mo-sys-color-on-primary);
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
