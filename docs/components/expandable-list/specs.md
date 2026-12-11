# Expandable list specs

The specs of the Expandable list component are its anatomy, the fields it reads, its states, its measurements and the tokens it takes from Lists.

```block
"@type": ItemList
view: expand
name: Questions
itemListElement:
  - name: Can I use my own domain?
    description: Yes. Add it in the site's settings and point its DNS to Morpheme.
```

## Parts from Material 3

Material 3 has no Expandable list component, so it is built from one Material 3 part. See [Overview](overview.md#not-a-material-3-component).

| Part | What the expandable list takes from it |
| :--- | :--- |
| Lists | the row's text styles, height, padding and states, and the List - Expand token set |

Everything that maps a Lists value onto an expandable list is inferred, and the page says so where it does it.

## The element it is

| Part | HTML element |
| :--- | :--- |
| Group | `<section class="mo-expandable-list" aria-label="…">` |
| Item | `<details>` (Morpheme's choice) |
| Item name | `<summary>` (Morpheme's choice) |
| Item text | the content of the `<details>` after the `<summary>` (Morpheme's choice) |

There is one class and no `mo-is-*` modifier. A closed item has no attribute, and an open item has the `open` attribute that the element sets itself, so the style reads `details[open]`.

## Anatomy

A list item has a container and label text, which are required, and optional parts such as supporting text, a leading icon, leading media and a trailing icon. The List - Expand set has a container color and a segmented container color for the expanded item only, and a trailing icon container color and icon color for both the collapsed and the expanded item.

These are Morpheme's parts, mapped from those (Morpheme's choice):

| Expandable list part | Required | Mapped from |
| :--- | :--- | :--- |
| Group | yes | List container |
| Item | yes, one for each item | List item container |
| Name | yes | list item label text |
| Trailing icon | yes | list item trailing icon |
| Text | yes, while the item is open | list item supporting text |
| Leading icon or image | no | list item leading icon or leading media |

## What it reads

| Source | Drawn as |
| :--- | :--- |
| `ItemList` `name` | the accessible name of the group (`aria-label`) |
| `ItemList` `url` | a "Show all" link after the group |
| item `name` | the `<summary>` text |
| item `description` | the text of the item |
| item `icon` | a leading icon in the `<summary>` |
| item `image` | a leading image in the `<summary>` |
| item `url` | a link inside the `<details>`, after the `description`, so it shows only when the item is open (Morpheme's choice) |

- The `url` link sits inside the `<details>`, after the `description`, and never inside the `<summary>`. A link in the `<summary>` would compete with the `<summary>`'s own toggle, so the opened text is the only place a link can go without fighting it. This is Morpheme's choice. Don't nest links or buttons directly in `<summary>` text.
- Nothing about the open items is stored. Every item starts closed, and a person's choice isn't saved. This is Morpheme's choice.
- Nothing about opening one item at a time is stored. The theme chooses it.
- An item without a `description` has nothing to open, so it is drawn as a plain row. This is Morpheme's choice.

## States

A list has the state groups Enabled, Enabled - Selected, Disabled, Disabled - Selected, Hovered, Hovered - Selected, Focused, Focused - Selected, Pressed (ripple), Pressed - Selected and Dragged (baseline only). The List - Expand set has the states collapsed and expanded. An expandable list draws these:

| State | Drawn |
| :--- | :--- |
| Collapsed | yes. The List - Expand set has a collapsed trailing icon. |
| Expanded | yes. The List - Expand set has an expanded container and trailing icon. |
| Enabled | yes |
| Hovered | yes, on the `<summary>` |
| Focused | yes, on the `<summary>` |
| Pressed | yes, on the `<summary>` |
| Disabled | no, because an item has no stored disabled state |
| Selected states | no, because an item has no stored selection. Expanded isn't selected |
| Dragged | no, because an item can't be dragged |

That the hovered, focused and pressed states of a list item apply to the `<summary>` is inferred. Morpheme's choice: the element marks an open item with the `open` attribute and a closed item without it, and the style reads `details[open]`. Open and closed are not a stored value.

## Measurements

A list item's container height is 56dp for one line, 72dp for two lines and 88dp for three lines. The tallest element within a list item determines the list item's height. The target size is at least 48x48dp.

Mapping these onto the `<summary>` is inferred. The height of an opened item follows its text and isn't a specified value.

## Tokens

An expandable list has no tokens of its own. It takes the List - Expand tokens and the tokens of the List parts it uses. The `md.comp.<component>.<property>` names become `--mo-` names, and nothing is shortened. See [Design tokens](../../foundations/design-tokens.md#names).

The colors are the Light, Default values. The token file names the role behind each value ([`docs/m3-tokens/md.comp.list.expand.json`](../../m3-tokens/md.comp.list.expand.json)), because Material 3 gives the values and not the role names. The two shapes have no value in Material 3's token viewer. Their values come from the token file only.

| Token | Part | Value | Role (token file) |
| :--- | :--- | :--- | :--- |
| `--mo-list-expand-expanded-list-item-container-color` | expanded item | `#FEF7FF` | `--mo-color-surface` |
| `--mo-list-expand-expanded-list-item-segmented-container-color` | expanded item, segmented | `#FEF7FF` | `--mo-color-surface` |
| `--mo-list-expand-collapsed-list-item-trailing-icon-container-color` | collapsed trailing icon container | `#FEF7FF` | `--mo-color-surface` |
| `--mo-list-expand-collapsed-list-item-trailing-icon-icon-color` | collapsed trailing icon | `#1D1B20` | `--mo-color-on-surface` |
| `--mo-list-expand-expanded-list-item-trailing-icon-container-color` | expanded trailing icon container | `#F3EDF7` | `--mo-color-surface-container` |
| `--mo-list-expand-expanded-list-item-trailing-icon-icon-color` | expanded trailing icon | `#1D1B20` | `--mo-color-on-surface` |
| `--mo-list-expand-container-shape` | container | `16dp` | `--mo-shape-corner-large` |
| `--mo-list-expand-trailing-icon-shape` | trailing icon | circular | `--mo-shape-corner-full` |

The text styles, the focus indicator and the state layers of the `<summary>` come from the List tokens, and the [List specs](../list/specs.md#tokens) table has them. Using them here is inferred.

The segmented container token is in the set, but an expandable list stores no style, so the theme chooses whether it uses it.

## Deviations from Material 3

None.

## Read more

- [Lists specs](https://m3.material.io/components/lists/specs) in Material Design 3: the List - Common and List - Expand token sets, measurements and states.
- [Overview](overview.md): why an expandable list is not a Material 3 component and how it relates to the List.
- [List specs](../list/specs.md#tokens): the text style, focus indicator and state layer tokens of the `<summary>`.
- [Design tokens](../../foundations/design-tokens.md#names): how `--mo-` names are made.
- Modern Web Guidance, HTML guide, "Disclosures: Details and Summary": how to wrap an accordion in a `<section>` with an accessible name, why a link or button doesn't go directly in a `<summary>`, and the list semantics of a `<ul>`.
