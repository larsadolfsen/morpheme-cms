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

Per the [Overview tab on m3.material.io](https://m3.material.io/components/button-groups/overview), button groups:

- Organize buttons and add interactions between them.
- Can contain buttons and icon buttons.
- Apply shape, motion and width changes to buttons and icon buttons to make them more interactive.
- Work with all button sizes: XS, S, M, L and XL.
- Support single-select, multi-select and selection-required.

The tab's "M3 Expressive update" says connected button groups replace the segmented button. It also says to use a button group instead of a segmented button, which is no longer recommended.

## When to use it

From **Usage** on the [Guidelines tab](https://m3.material.io/components/button-groups/guidelines):

- Standard groups add interaction between adjacent buttons so they respond to each other. When a button in a standard group is selected, the selected button changes shape and width, a selected toggle button also changes color, and adjacent buttons move and temporarily change width.
- Use a connected group when the button content is related and buttons can be selected. It helps people select options, switch views or sort elements in a page. It behaves like a standard group, except it doesn't affect adjacent buttons.

See [Guidelines](guidelines.md).

## Views

A button group is not a block of its own. An [`ItemList`](../../develop/collections.md) block draws its items as a button group in this view:

| `view` | Items | What is different |
| :--- | :--- | :--- |
| `buttons` | `ListItem` | One button per item. |

Switching to another view never drops data. A view that doesn't show a field keeps it. See [Collections](../../develop/collections.md#views).

## What it reads

The `buttons` view reads these fields of each item. See [Data](../../develop/data.md) and [Collections](../../develop/collections.md#items).

| Item field | Drawn as |
| :--- | :--- |
| `name` | the button's label |
| `url` | where the button goes. The button is a link. |
| `icon` | an icon before the label |

The view doesn't draw `description` or `image`, and it keeps them. A button's color style, its size, its shape and a selection aren't stored. See [Specs](specs.md#what-it-reads).

## Variants

The Specs tab prints two variants. Its Expressive column lists both as "Available", so the tab's order is the page order. The Overview tab lists web Expressive as "Unavailable".

| Variant | Page | What it does |
| :--- | :--- | :--- |
| Standard button group | [Standard](standard.md) | Per the Specs tab, "Selection & activation": adds interaction between adjacent buttons when a button is selected or activated. |
| Connected button group | [Connected](connected.md) | Per the Specs tab, "Selection & activation": doesn't add any interaction between buttons, and only affects the shape of the button being selected or activated. |

Morpheme: the theme chooses the variant for every button group on the site. A writer doesn't choose it, and the stored data has no field for it. The base theme's variant is the standard button group. This is inferred from the Guidelines tab, which says to avoid a connected group when none of the buttons can be toggled, and the buttons of this view are links.

## Read next

- [Specs](specs.md): anatomy, states, measurements, the fields a button group reads and its tokens.
- [Guidelines](guidelines.md): when to use each variant, and how a group adapts to the screen.
- [Accessibility](accessibility.md): what the base theme guarantees.
- [Design tokens](../../foundations/design-tokens.md): how `--mo-` names are made.
