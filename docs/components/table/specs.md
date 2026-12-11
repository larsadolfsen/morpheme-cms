# Table specs

The specs of the Table component are its anatomy, the fields it reads, its states, its measurements and the tokens it takes from Divider and Lists.

```block
"@type": ItemList
view: table
name: Plans
itemListElement:
  - "@type": Product
    name: Basic
    url: /products/basic/
    offers: { price: 9, priceCurrency: EUR }
```

## Parts from Material 3

Material 3 has no Table component, so the table is built from two Material 3 parts. See [Overview](overview.md#not-a-material-3-component).

| Part | What the table takes from it |
| :--- | :--- |
| Divider | the line between rows |
| Lists | the row's text styles, height, padding and states |

Everything that maps a part's value onto the table is inferred, and the page says so where it does it.

## Anatomy

A divider is a simple line. A list item has a container and label text, which are required, and optional parts such as supporting text, trailing text, a leading icon, leading media and a divider.

These are Morpheme's parts, mapped from those:

| Table part | Required | Mapped from |
| :--- | :--- | :--- |
| Caption | no | Morpheme: not drawn. The scroll box has an `aria-label` instead. |
| Header row | yes | the field labels |
| Row | yes, one for each item | List item container |
| Name cell | yes | list item label text, with the leading icon or leading media |
| Value cells | no | list item supporting text and trailing text |
| Row divider | no | Divider |

## What it reads

| Source | Drawn as |
| :--- | :--- |
| `ItemList` `name` | not drawn |
| `ItemList` `url` | not drawn |
| item `name` | the name cell, as plain text |
| item `icon` or `image` | in the name cell, before the name |
| item type fields, for example `offers` | a column for each field some item has |
| item `description` | the last column |

- The columns are in a fixed order. Only a column's alignment is stored. See [Overview](overview.md#what-it-reads).
- Each column header is the field's label from the site's language file.
- A field that no item has gets no column. An item without the field leaves the cell empty.
- A table has no stored sorting, selection or pagination, so none is drawn. Lists can be selected, and a table isn't selectable.

## States

A list item has these state groups: Enabled, Enabled - Selected, Disabled, Disabled - Selected, Hovered, Hovered - Selected, Focused, Focused - Selected, Pressed (ripple), Pressed - Selected and Dragged (baseline only). A table draws these:

| State | Drawn |
| :--- | :--- |
| Enabled | yes |
| Hovered | no, because the block draws no link in a row |
| Focused | no, because the block draws no link in a row |
| Pressed | no, because the block draws no link in a row |
| Disabled | no, because an item has no stored disabled state |
| Selected states | no, because an item has no stored selection |
| Dragged | no, because an item can't be dragged |

That a table draws the hovered, focused and pressed states of a list item is inferred.

## Measurements

A list item's container height is 56dp for one line, 72dp for two lines and 88dp for three lines. The tallest element within a list item determines the list item's height.

A list item's label left padding is 16dp. A divider's thickness is 1dp, its full width is 100%, and its top and bottom margins are 8dp.

Mapping these onto a table row is inferred.

## Tokens

A table has no tokens of its own. It takes tokens from its two parts. The `md.comp.<component>.<property>` names become `--mo-` names, and nothing is shortened. See [Design tokens](../../foundations/design-tokens.md#names).

The values in the table are the Light, Default values of the two parts. The token file names the role behind each value (`docs/m3-tokens/md.comp.divider.json` and `docs/m3-tokens/md.comp.list.json`), because Material 3 gives values and not role names.

| Token | Part | Value | Role (token file) |
| :--- | :--- | :--- | :--- |
| `--mo-divider-thickness` | Divider | `1dp` | none |
| `--mo-divider-color` | Divider | `#CAC4D0` | `--mo-color-outline-variant` |
| `--mo-list-list-item-container-color` | Lists | `#FEF7FF` | `--mo-color-surface` |
| `--mo-list-list-item-label-text-color` | Lists | `#1D1B20` | `--mo-color-on-surface` |
| `--mo-list-list-item-supporting-text-color` | Lists | `#49454F` | `--mo-color-on-surface-variant` |
| `--mo-list-list-item-hover-state-layer-color` | Lists | `#1D1B20` | `--mo-color-on-surface` |
| `--mo-list-list-item-hover-state-layer-opacity` | Lists | `0.08` | `--mo-state-hover-state-layer-opacity` |
| `--mo-list-list-item-focus-state-layer-color` | Lists | `#1D1B20` | `--mo-color-on-surface` |
| `--mo-list-list-item-focus-state-layer-opacity` | Lists | `0.1` | `--mo-state-focus-state-layer-opacity` |
| `--mo-list-list-item-pressed-state-layer-color` | Lists | `#1D1B20` | `--mo-color-on-surface` |
| `--mo-list-list-item-pressed-state-layer-opacity` | Lists | `0.1` | `--mo-state-pressed-state-layer-opacity` |
| `--mo-list-focus-indicator-color` | Lists | `#625B71` | `--mo-color-secondary` |

Two differences between the parts matter here:

- Lists give a divider color of `#79747E` and a divider height of 1dp for a list. Divider gives `#CAC4D0`. The table uses the Divider part's values, and that is Morpheme's choice.
- Lists give a focus indicator offset of `-3dp` and a thickness of 3dp. A table row takes the focus indicator color above, and the dp to px step for any size is inferred.

Some rows of the Lists specs, among them the divider rows, are marked with a warning icon. This page doesn't say what the icon means, because Material 3's text doesn't.

## Deviations from Material 3

None.

## Read more

- [Overview](overview.md#not-a-material-3-component): why a table is not a Material 3 component.
- [Guidelines](guidelines.md): what to put in a table and how it adapts.
- [Accessibility](accessibility.md): what the base theme guarantees and what a theme must keep.
- [Design tokens](../../foundations/design-tokens.md#names): how `md.comp` names become `--mo-` names.
- [Divider](https://m3.material.io/components/divider) in Material Design 3: the line between rows, with its thickness, color and margins.
- [Lists](https://m3.material.io/components/lists) in Material Design 3: the row's text styles, heights, padding, states and focus indicator.
