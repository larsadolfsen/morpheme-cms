# Button group

A button group organizes buttons and adds interactions between them, and comes in two variants: standard and connected.

```block
"@type": ItemList
view: buttons
itemListElement:
  - name: Get started
    url: /get-started/
  - name: Pricing
    url: /pricing/
  - name: Contact
    url: /contact/
```

## What it is

Button groups:

- Organize buttons and add interactions between them.
- Can contain buttons and icon buttons.
- Apply shape, motion and width changes to buttons and icon buttons to make them more interactive.
- Work with all button sizes: XS, S, M, L and XL.
- Support single-select, multi-select and selection-required.

Connected button groups replace the segmented button. Use a button group instead of a segmented button, which is no longer recommended.

## When to use it

- Standard groups add interaction between adjacent buttons so they respond to each other. When a button in a standard group is selected, the selected button changes shape and width, a selected toggle button also changes color, and adjacent buttons move and temporarily change width.
- Use a connected group when the button content is related and buttons can be selected. It helps people select options, switch views or sort elements in a page. It behaves like a standard group, except it doesn't affect adjacent buttons.

See [Guidelines](guidelines.md).

## Views

A button group is not a block of its own. The [`ItemList`](../../develop/collections.md) block in the `buttons` view draws each item as its own `mo-button` in a row, `mo-block-buttons`, with no group around them. The button group is the component `mo-button-group`, which the parts showcase uses.

| `view`    | Items      | What is different                 |
| :-------- | :--------- | :-------------------------------- |
| `buttons` | `ListItem` | One button per item, not grouped. |

Switching to another view never drops data. A view that doesn't show a field keeps it. See [Collections](../../develop/collections.md#views).

## What it reads

The `buttons` view reads these fields of each item. See [Data](../../develop/data.md) and [Collections](../../develop/collections.md#items).

| Item field | Drawn as                                     |
| :--------- | :------------------------------------------- |
| `name`     | the button's label                           |
| `url`      | where the button goes. The button is a link. |
| `icon`     | an icon before the label                     |

The view doesn't draw `description` or `image`, and it keeps them. A writer picks the kind of each button: filled, tonal, outlined or text. Every button is drawn at the small size with the round shape, and none is a toggle. See [Specs](specs.md#what-it-reads).

## Variants

There are two variants. Both are available in M3 Expressive, and web Expressive is listed as "Unavailable".

| `variant`   | Variant                | Page                      | What it does                                                                                                       |
| :---------- | :--------------------- | :------------------------ | :----------------------------------------------------------------------------------------------------------------- |
| `standard`  | Standard button group  | [Standard](standard.md)   | Adds interaction between adjacent buttons when a button is selected or activated.                                  |
| `connected` | Connected button group | [Connected](connected.md) | Doesn't add any interaction between buttons, and only affects the shape of the button being selected or activated. |

Morpheme's choice: a writer picks the variant with `variant`. When none is picked, it is `standard`, the first variant Material 3 lists. This is inferred: avoid a connected group when none of the buttons can be toggled, and the buttons of the `buttons` view are links.

## Read next

- [Specs](specs.md): anatomy, states, measurements, the fields a button group reads and its tokens.
- [Guidelines](guidelines.md): when to use each variant, and how a group adapts to the screen.
- [Accessibility](accessibility.md): what Material 3 asks for and what a button group keeps.
- [Design tokens](../../foundations/design-tokens.md): how `--mo-` names are made.

## Read more

- [Button groups overview](https://m3.material.io/components/button-groups/overview) in Material Design 3: what a button group is and what it contains.
- [Button groups guidelines](https://m3.material.io/components/button-groups/guidelines) in Material Design 3: when to use each variant.
