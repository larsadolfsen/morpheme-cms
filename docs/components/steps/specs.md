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

Material 3 has no Steps component, so steps are built from two Material 3 parts. See [Overview](overview.md#not-a-material-3-component).

| Part | What the steps take from it |
| :--- | :--- |
| Lists | the leading avatar that holds the number, the label text, the supporting text and the spacing |
| Divider | the line between one number and the next (inferred: Material 3 doesn't say a divider joins numbers) |

Everything that maps a part's value onto steps is inferred, and the page says so where it does it.

## Anatomy

A list item has a container and label text, which are required, and optional parts such as supporting text, a leading avatar and a divider. List items can include images in circular or expressive shapes to represent a person or entity. Using the leading avatar for a number is inferred.

These are Morpheme's parts, mapped from those:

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

A list item has these state groups: Enabled, Enabled - Selected, Disabled, Disabled - Selected, Hovered, Hovered - Selected, Focused, Focused - Selected, Pressed (ripple), Pressed - Selected and Dragged (baseline only). Steps draw these:

| State | Drawn |
| :--- | :--- |
| Enabled | yes |
| Hovered, Focused, Pressed (ripple) | no state layer on the step. A heading with a `url` is a native link, and it takes the browser's link behavior. (Morpheme's choice) |
| Disabled | no, because a step has no stored disabled state (Morpheme's choice) |
| Selected states | no, because a step has no stored selection (Morpheme's choice) |
| Dragged | no, because a step can't be dragged (Morpheme's choice) |

A link in the heading takes the focus indicator color `--mo-list-focus-indicator-color`. Drawing it for a link is inferred.

## Measurements

A list item has these values:

| Attribute | Value |
| :--- | :--- |
| Leading avatar size | 40dp |
| Space between parts | 12dp |
| Leading space | 16dp |
| Top space and bottom space | 10dp |

A divider's thickness is 1dp.

Mapping these onto a step is inferred. The container heights of 56dp, 72dp and 88dp that a list item has don't apply: a step's height is the height of its heading and text.

## Tokens

Steps have no tokens of their own. They take tokens from their two parts. The `md.comp.<component>.<property>` names become `--mo-` names, and nothing is shortened. See [Design tokens](../../foundations/design-tokens.md#names).

The values in the table are the Light, Default values of the two parts. The token file names the role behind each value (`docs/m3-tokens/md.comp.list.json` and `docs/m3-tokens/md.comp.divider.json`), because Material 3 gives values and not role names. One value is only in the token file, and its row says so.

| Token | Part | Value | Role (token file) |
| :--- | :--- | :--- | :--- |
| `--mo-list-list-item-leading-avatar-color` | Lists | `#EADDFF` | `--mo-color-primary-container` |
| `--mo-list-list-item-leading-avatar-label-color` | Lists | `#4F378B` | `--mo-color-on-primary-container` |
| `--mo-list-list-item-leading-avatar-size` | Lists | `40dp` | none |
| `--mo-list-list-item-leading-avatar-shape` | Lists | `circular` | `--mo-shape-corner-full` |
| `--mo-list-list-item-leading-avatar-label-size` | Lists | `16pt` | `--mo-typescale-title-medium-size` |
| `--mo-list-list-item-leading-avatar-label-line-height` | Lists | `24pt` | `--mo-typescale-title-medium-line-height` |
| `--mo-list-list-item-leading-avatar-label-tracking` | Lists | `0.15pt` | `--mo-typescale-title-medium-tracking` |
| `--mo-list-list-item-leading-avatar-label-weight` | Lists | `500` | `--mo-typescale-title-medium-weight` |
| `--mo-list-list-item-between-space` | Lists | `12dp` | `--mo-measurement-space150` |
| `--mo-list-list-item-label-text-color` | Lists | `#1D1B20` | `--mo-color-on-surface` |
| `--mo-list-list-item-supporting-text-color` | Lists | `#49454F` | `--mo-color-on-surface-variant` |
| `--mo-list-focus-indicator-color` | Lists | `#625B71` | `--mo-color-secondary` |
| `--mo-divider-thickness` | Divider | `1dp` | none |
| `--mo-divider-color` | Divider | `#CAC4D0` | `--mo-color-outline-variant` |

- Lists give the avatar shape as a token name without a value, so the shape comes from the token file.
- Lists give a divider color of `#79747E` for a list. Divider gives `#CAC4D0`. The steps use the Divider part's value, and that is Morpheme's choice.
- Lists give the type sizes in points. The dp to px step for sizes, and the pt to px step for type, are inferred.

## Deviations from Material 3

None.

## Read more

- [Overview](overview.md#not-a-material-3-component): why steps are not a Material 3 component.
- [Guidelines](guidelines.md): what to put in steps and how they adapt.
- [Accessibility](accessibility.md): what the base theme guarantees and what a theme must keep.
- [Design tokens](../../foundations/design-tokens.md#names): how `md.comp` names become `--mo-` names.
- [Lists](https://m3.material.io/components/lists) in Material Design 3: the leading avatar, label and supporting text, spacing, states and focus indicator.
- [Divider](https://m3.material.io/components/divider) in Material Design 3: the line between one number and the next, with its thickness and color.
