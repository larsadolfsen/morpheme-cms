# Divider

A divider is a thin line that groups content in lists and other containers.

A divider above an entry's buttons, as JSON in its `ListItem`:

```json
{
  "@type": "ListItem",
  "@id": "e1a7",
  "position": 1,
  "divider": true,
  "item": {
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
}
```

## Where Morpheme uses it

- On the site: a line above an entry's buttons when its `ListItem` has `divider`, and between the parts of the navigation drawer
- In the editor: between groups in its lists, menus, and its footer

## Fields

An entry asks for a divider with its `ListItem`'s `divider`, as [Data model](../../foundations/data-model.md#entries) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `divider` | `ListItem` | A line above the entry's buttons |

## Markup

A divider that separates groups is an `hr` element. A divider that only decorates is a `div` hidden from screen readers:

```html
<hr class="mo-divider">
<hr class="mo-divider mo-is-vertical" aria-orientation="vertical">
```

## Tokens

A theme that uses the divider fills these tokens. The values come from the token file `docs/m3-tokens/md.comp.divider.json`, which resolves every token to a value.

```css
:root {
  --mo-comp-divider-thickness: 1px;
  --mo-comp-divider-color: var(--mo-sys-color-outline-variant);
}
```

## Accessibility

- A divider between groups has the `separator` role, from the `hr` element
- A divider never takes the focus
- A divider only shows a grouping that the markup already gives, like separate lists, so it never carries meaning by itself

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/divider/overview), [Specs](https://m3.material.io/components/divider/specs), [Guidelines](https://m3.material.io/components/divider/guidelines), and [Accessibility](https://m3.material.io/components/divider/accessibility) of dividers in Material 3
