# Divider

Dividers are thin lines that group content in lists or other containers.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `divider` | `true` on a `ListItem` draws a line above the entry's buttons | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-divider` |
| Tokens | `--mo-comp-divider-*` |

## Example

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

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/divider/overview):

- Make dividers visible but not bold.
- Use dividers only when items can't be grouped with open space.
- Use dividers to group things, not to separate single items.

## Where Morpheme uses it

- **Site:** A divider draws a line above an entry's buttons when its `ListItem` has `divider`, and between the parts of the navigation drawer.
- **Editor:** Dividers group the editor's lists, menus, and footer.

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

To change the divider in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.divider.json`.

```css
:root {
  --mo-comp-divider-thickness: 1px;
  --mo-comp-divider-color: var(--mo-sys-color-outline-variant);
}
```

## Accessibility

- A divider between groups has the `separator` role, from the `hr` element.
- A divider never takes the focus.
- A divider only shows a grouping that the markup already gives, like separate lists, so it never carries meaning by itself.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/divider/overview), [Specs](https://m3.material.io/components/divider/specs), [Guidelines](https://m3.material.io/components/divider/guidelines), and [Accessibility](https://m3.material.io/components/divider/accessibility) of dividers in Material 3
