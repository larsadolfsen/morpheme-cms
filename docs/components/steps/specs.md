# Steps specs

The specs of the Steps component are its anatomy, the fields it reads, its states, its measurements and the tokens it takes from Lists and Divider.

```block
"@type": ItemList
view: steps
name: Get started
itemListElement:
  - "@type": HowToStep
    name: Install
    description: Run the installer and open the editor.
```

## Parts from Material 3

Material 3 has no Steps component, so steps are built from two Material 3 parts. I read all four tabs of both. See [Overview](overview.md#not-a-material-3-component).

| Part | What the steps take from it | Tabs |
| :--- | :--- | :--- |
| [Lists](https://m3.material.io/components/lists) | the leading avatar that holds the number, the label text, the supporting text and the spacing | Overview, Specs, Guidelines, Accessibility |
| [Divider](https://m3.material.io/components/divider) | the line between one number and the next (inferred: Material 3 doesn't say a divider joins numbers) | Overview, Specs, Guidelines, Accessibility |

Everything that maps a part's value onto steps is inferred, and the page says so where it does it.

## Anatomy

A list item has a container and label text, which are required, and optional parts such as supporting text, a leading avatar and a divider (Lists, Specs tab). Material 3 says "List items can include images in circular or expressive shapes to represent a person or entity" (Lists, Guidelines tab). Using the leading avatar for a number is inferred.

These are Morpheme's own parts, mapped from those:

| Step part | Required | Mapped from |
| :--- | :--- | :--- |
| List | yes | the `<ol>` |
| Step | yes, one for each item | List item container |
| Number | yes | Leading avatar, with its label |
| Heading | yes | Label text |
| Text | no | Supporting text |
| Line | no, and none after the last step | Divider |

## What it reads

| Source | Drawn as |
| :--- | :--- |
| `ItemList` `name` | the `aria-label` of the `<ol>` |
| `ItemList` `url` | a "Show all" link after the steps |
| item `name` | the heading |
| item `description` | the text |
| item `url` | the heading is a link to this address |

- The number is not stored. The `<ol>` counts the items in order.
- The `icon` and `image` of an item are kept and not drawn.
- A step has no stored selection, state or action, so none is drawn.

## States

The Lists tab prints these state groups for a list item: Enabled, Enabled - Selected, Disabled, Disabled - Selected, Hovered, Hovered - Selected, Focused, Focused - Selected, Pressed (ripple), Pressed - Selected and Dragged (baseline only) (Lists, Specs tab). Steps draw these:

| State | Drawn | Source |
| :--- | :--- | :--- |
| Enabled | yes | Lists, Specs tab |
| Hovered, Focused, Pressed (ripple) | no state layer on the step. A heading with a `url` is a native link, and it takes the browser's link behavior. | Morpheme's own |
| Disabled | no, because a step has no stored disabled state | Morpheme's own |
| Selected states | no, because a step has no stored selection | Morpheme's own |
| Dragged | no, because a step can't be dragged | Morpheme's own |

A link in the heading takes the focus indicator color `--mo-list-focus-indicator-color` (Lists, Specs tab). Drawing it for a link is inferred.

## Measurements

The Lists tab prints these values for a list item (Lists, Specs tab):

| Attribute | Value |
| :--- | :--- |
| Leading avatar size | 40dp |
| Space between parts | 12dp |
| Leading space | 16dp |
| Top space and bottom space | 10dp |

The Divider tab prints a divider thickness of 1dp (Divider, Specs tab).

Mapping these onto a step is inferred. The container heights of 56dp, 72dp and 88dp that the Lists tab prints don't apply: a step's height is the height of its heading and text.

## Tokens

Steps have no tokens of their own. They take tokens from their two parts. The `md.comp.<component>.<property>` names become `--mo-` names, and nothing is shortened. See [Design tokens](../../foundations/design-tokens.md#names).

The values in the table are the Specs tabs' text, Light, Default. The token file names the role behind each value (`docs/m3-tokens/md.comp.list.json` and `docs/m3-tokens/md.comp.divider.json`), because the tabs print values and not role names. One value is only in the token file, and its row says so.

| Token | Part | Value | Role (token file) | Source of the value |
| :--- | :--- | :--- | :--- | :--- |
| `--mo-list-list-item-leading-avatar-color` | Lists | `#EADDFF` | `--mo-color-primary-container` | Lists, Specs tab |
| `--mo-list-list-item-leading-avatar-label-color` | Lists | `#4F378B` | `--mo-color-on-primary-container` | Lists, Specs tab |
| `--mo-list-list-item-leading-avatar-size` | Lists | `40dp` | none | Lists, Specs tab |
| `--mo-list-list-item-leading-avatar-shape` | Lists | `circular` | `--mo-shape-corner-full` | token file |
| `--mo-list-list-item-leading-avatar-label-size` | Lists | `16pt` | `--mo-typescale-title-medium-size` | Lists, Specs tab |
| `--mo-list-list-item-leading-avatar-label-line-height` | Lists | `24pt` | `--mo-typescale-title-medium-line-height` | Lists, Specs tab |
| `--mo-list-list-item-leading-avatar-label-tracking` | Lists | `0.15pt` | `--mo-typescale-title-medium-tracking` | Lists, Specs tab |
| `--mo-list-list-item-leading-avatar-label-weight` | Lists | `500` | `--mo-typescale-title-medium-weight` | Lists, Specs tab |
| `--mo-list-list-item-between-space` | Lists | `12dp` | `--mo-measurement-space150` | Lists, Specs tab |
| `--mo-list-list-item-label-text-color` | Lists | `#1D1B20` | `--mo-color-on-surface` | Lists, Specs tab |
| `--mo-list-list-item-supporting-text-color` | Lists | `#49454F` | `--mo-color-on-surface-variant` | Lists, Specs tab |
| `--mo-list-focus-indicator-color` | Lists | `#625B71` | `--mo-color-secondary` | Lists, Specs tab |
| `--mo-divider-thickness` | Divider | `1dp` | none | Divider, Specs tab |
| `--mo-divider-color` | Divider | `#CAC4D0` | `--mo-color-outline-variant` | Divider, Specs tab, and Color, "Outline variant" |

- The Lists tab prints the avatar shape as a token name without a value, so the shape comes from the token file.
- The Lists tab prints a divider color of `#79747E` for a list (Lists, Specs tab). The Divider tab prints `#CAC4D0` (Divider, Specs tab). The steps use the Divider part's value, and that choice is Morpheme's own.
- The Lists tab prints the type sizes in points. The dp to px step for sizes, and the pt to px step for type, are inferred.

## Deviations from Material 3

None.
