# Text button

A text button, with `componentType: TextButton`, is a button with only its label, for the least important action

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `TextButton` |
| Class | `mo-button` `mo-is-text` |
| Tokens | `--mo-comp-button-text-*` |

## Example

A text button in an `item`'s `potentialAction`, as JSON:

```json
{
  "@type": "Thing",
  "name": "Pro",
  "potentialAction": [
    {
      "name": "Buy Pro",
      "target": "/buy/pro/",
      "componentType": "TextButton"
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
<a class="mo-button mo-is-text" href="/buy/pro/">Buy Pro</a>
```

## Tokens

To change the text button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.button.text.json`.

```css
:root {
  --mo-comp-button-text-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-text-disabled-container-opacity: 0.1;
  --mo-comp-button-text-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-text-disabled-label-text-opacity: 0.38;
  --mo-comp-button-text-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-button-text-disabled-icon-opacity: 0.38;
  --mo-comp-button-text-hovered-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-button-text-hovered-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-hovered-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-focused-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-button-text-focused-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-focused-icon-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-button-text-pressed-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-button-text-pressed-icon-color: var(--mo-sys-color-primary);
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
