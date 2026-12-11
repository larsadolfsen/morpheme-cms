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

Material 3 has no Table component, so the table is built from two Material 3 parts. I read all four tabs of both. See [Overview](overview.md#not-a-material-3-component).

| Part | What the table takes from it | Tabs |
| :--- | :--- | :--- |
| [Divider](https://m3.material.io/components/divider) | the line between rows | Overview, Specs, Guidelines, Accessibility |
| [Lists](https://m3.material.io/components/lists) | the row's text styles, height, padding and states | Overview, Specs, Guidelines, Accessibility |

Everything that maps a part's value onto the table is inferred, and the page says so where it does it.

## Anatomy

Material 3 describes a divider as "a simple line" (Divider, Guidelines tab). A list item has a container and label text, which are required, and optional parts such as supporting text, trailing text, a leading icon, leading media and a divider (Lists, Specs tab).

These are Morpheme's own parts, mapped from those:

| Table part | Required | Mapped from |
| :--- | :--- | :--- |
| Caption | yes | `ItemList` `name` |
| Header row | yes | the field labels |
| Row | yes, one for each item | List item container |
| Name cell | yes | list item label text, with the leading icon or leading media |
| Value cells | no | list item supporting text and trailing text |
| Row divider | no | Divider |

## What it reads

| Source | Drawn as |
| :--- | :--- |
| `ItemList` `name` | the `<caption>` |
| `ItemList` `url` | a "Show all" link after the table |
| item `name` | the name cell, linked by the item's `url` |
| item `icon` or `image` | in the name cell, before the name |
| item type fields, for example `offers` | a column for each field some item has |
| item `description` | the last column |

- The columns are in a fixed order and nothing about them is stored. See [Overview](overview.md#what-it-reads).
- Each column header is the field's label from the site's language file.
- A field that no item has gets no column. An item without the field leaves the cell empty.
- A table has no stored sorting, selection or pagination, so none is drawn. Lists can be selected (Lists, Specs tab), and a table isn't selectable.

## States

A row with a `url` is a link. Material 3's Lists tab prints these state groups for a list item: Enabled, Enabled - Selected, Disabled, Disabled - Selected, Hovered, Hovered - Selected, Focused, Focused - Selected, Pressed (ripple), Pressed - Selected and Dragged (baseline only) (Lists, Specs tab). A table draws these:

| State | Drawn | Source |
| :--- | :--- | :--- |
| Enabled | yes | Lists, Specs tab |
| Hovered | yes, for a row with a `url` | Lists, Specs tab |
| Focused | yes, for a row with a `url` | Lists, Specs tab |
| Pressed | yes, for a row with a `url` | Lists, Specs tab |
| Disabled | no, because an item has no stored disabled state | |
| Selected states | no, because an item has no stored selection | |
| Dragged | no, because an item can't be dragged | |

That a table draws the hovered, focused and pressed states of a list item is inferred.

## Measurements

The Lists tab prints container heights of 56dp for one line, 72dp for two lines and 88dp for three lines (Lists, Specs tab). It says "the tallest element within a list item determines the list item's height" (Lists, Overview tab).

The Lists tab prints a label left padding of 16dp (Lists, Specs tab). The Divider tab prints a divider thickness of 1dp, a full width of 100%, and top and bottom margins of 8dp (Divider, Specs tab).

Mapping these onto a table row is inferred.

## Tokens

A table has no tokens of its own. It takes tokens from its two parts. The `md.comp.<component>.<property>` names become `--mo-` names, and nothing is shortened. See [Design tokens](../../foundations/design-tokens.md#names).

The values in the table are the Specs tabs' text, Light, Default. The token file names the role behind each value (`docs/m3-tokens/md.comp.divider.json` and `docs/m3-tokens/md.comp.list.json`), because the tabs print values and not role names.

| Token | Part | Value | Role (token file) | Source of the value |
| :--- | :--- | :--- | :--- | :--- |
| `--mo-divider-thickness` | Divider | `1dp` | none | Divider, Specs tab |
| `--mo-divider-color` | Divider | `#CAC4D0` | `--mo-color-outline-variant` | Divider, Specs tab, and Color, "Outline variant" |
| `--mo-list-list-item-container-color` | Lists | `#FEF7FF` | `--mo-color-surface` | Lists, Specs tab |
| `--mo-list-list-item-label-text-color` | Lists | `#1D1B20` | `--mo-color-on-surface` | Lists, Specs tab |
| `--mo-list-list-item-supporting-text-color` | Lists | `#49454F` | `--mo-color-on-surface-variant` | Lists, Specs tab |
| `--mo-list-list-item-hover-state-layer-color` | Lists | `#1D1B20` | `--mo-color-on-surface` | Lists, Specs tab |
| `--mo-list-list-item-hover-state-layer-opacity` | Lists | `0.08` | `--mo-state-hover-state-layer-opacity` | Lists, Specs tab |
| `--mo-list-list-item-focus-state-layer-color` | Lists | `#1D1B20` | `--mo-color-on-surface` | Lists, Specs tab |
| `--mo-list-list-item-focus-state-layer-opacity` | Lists | `0.1` | `--mo-state-focus-state-layer-opacity` | Lists, Specs tab |
| `--mo-list-list-item-pressed-state-layer-color` | Lists | `#1D1B20` | `--mo-color-on-surface` | Lists, Specs tab |
| `--mo-list-list-item-pressed-state-layer-opacity` | Lists | `0.1` | `--mo-state-pressed-state-layer-opacity` | Lists, Specs tab |
| `--mo-list-focus-indicator-color` | Lists | `#625B71` | `--mo-color-secondary` | Lists, Specs tab |

Two differences between the tabs matter here:

- The Lists tab prints a divider color of `#79747E` and a divider height of 1dp for a list (Lists, Specs tab). The Divider tab prints `#CAC4D0` (Divider, Specs tab). The table uses the Divider part's values, and that choice is Morpheme's own.
- The Lists tab prints a focus indicator offset of `-3dp` and a thickness of 3dp (Lists, Specs tab). A table row takes the focus indicator color above, and the dp to px step for any size is inferred.

The Lists tab marks some rows, among them the divider rows, with a warning icon. This page doesn't say what the icon means, because the tab's text doesn't.

## Deviations from Material 3

None.
