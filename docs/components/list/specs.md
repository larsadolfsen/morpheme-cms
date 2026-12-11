# List specs

The specs of the List component are its anatomy, states, the fields it reads and its tokens.

```block
"@type": ItemList
view: list
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    icon: bolt
    url: /speed/
```

## Anatomy

A list item has these parts. The container and the label text are required.

| Part | Required | Field |
| :--- | :--- | :--- |
| Container | yes | |
| Label text | yes | `name` |
| Supporting text | no | `description` |
| Leading icon | no | `icon` |
| Leading media (image or video) | no | `image` |
| Overline | no | |
| Trailing text | no | |
| Trailing icon | no | `url` (an arrow after a linked item) |
| Leading avatar | no | `image` |
| Divider | no | |

## Parts Morpheme draws

Morpheme draws a subset of the optional parts above.

| Drawn from stored data | Field |
| :--- | :--- |
| Label text | `name` |
| Supporting text | `description` |
| Leading icon | `icon` |
| Leading avatar, image or video (a landscape image) | `image`, as the writer chooses |
| Link (the whole item) and its trailing arrow | `url` |

Not drawn: overline, trailing text, selection controls, secondary actions, swipe and selection. A divider is also not drawn. The segmented variant separates its items with the gap, and the standard variant draws no separator. This isn't a deviation, because drawing some of the optional parts doesn't contradict Material 3.

The leading, content and trailing areas are slots. They need custom code, and the content slot is the largest. Badges aren't supported on the web.

## What it reads

An item with a more specific type keeps its extra fields, and the `list` view doesn't draw them. See [Collections](../../develop/collections.md#items).

| Field | Part | If missing |
| :--- | :--- | :--- |
| `name` | label text | (always set) |
| `description` | supporting text | one-line item |
| `icon` | leading icon | no leading part |
| `image` | leading avatar, image or video, as the writer chooses | no leading part |
| `url` | the item is a link, with a trailing arrow | a plain item, with no arrow |

## States

A list item has these states, each with an unselected and a selected form: enabled, disabled, hovered, focused, pressed and dragged. A drawn `list` item can be enabled, hovered, focused and pressed. Morpheme's choice: the `list` view draws no selection, and it doesn't reorder items, so it doesn't draw the disabled, dragged and selected states.

The segmented variant changes shape with the state:

- Unselected list items have a 4dp inner corner radius and a 16dp outer corner radius.
- Selected list items have a 16dp corner radius all around.

The corner radius of each other state is in [`docs/m3-tokens/md.comp.list.json`](../../m3-tokens/md.comp.list.json), the token export. Hovered is 12dp there, and focused, pressed and dragged are 16dp. Material 3's token viewer shows shapes as swatches without numbers.

## Measurements

| Part | Value |
| :--- | :--- |
| Container height | 56dp, 72dp or 88dp, set by the tallest element |
| Label left padding | 16dp |
| Leading element left padding | 16dp |
| Trailing element left padding | 16dp |
| Trailing element right padding | 24dp |
| Targets | 48dp |
| Top and bottom space | 10dp |
| Space between parts | 12dp |
| Gap between segments | 2dp |
| Leading icon | 24dp, 20dp in Expressive |
| Leading image | 56dp by 56dp |

The top and bottom space, the space between parts, the gap between segments, the leading icon size and the leading image size come from the token file [`docs/m3-tokens/md.comp.list.json`](../../m3-tokens/md.comp.list.json).

The tallest element sets the height. The elements are middle-aligned, and top-aligned at 88dp and above or with three or more lines of text.

## Tokens

The List tokens are in two sets, Common and Expand. The `md.comp.list` names become `--mo-list-` names. See [Design tokens](../../foundations/design-tokens.md#names). This table is the part the `list` view reads.

| Token | Role | Value in Material 3 |
| :--- | :--- | :--- |
| `--mo-list-list-item-container-color` | container | `--mo-color-surface` |
| `--mo-list-list-item-segmented-container-color` | container, segmented | `--mo-color-surface` |
| `--mo-list-list-item-label-text-color` | label text | `--mo-color-on-surface` |
| `--mo-list-list-item-supporting-text-color` | supporting text | `--mo-color-on-surface-variant` |
| `--mo-list-list-item-leading-icon-color` | leading icon | `--mo-color-on-surface-variant` |
| `--mo-list-list-item-hover-state-layer-opacity` | hovered state layer | `0.08` |
| `--mo-list-list-item-focus-state-layer-opacity` | focused state layer | `0.1` |
| `--mo-list-list-item-pressed-state-layer-opacity` | pressed state layer | `0.1` |
| `--mo-list-focus-indicator-color` | focus indicator | `--mo-color-secondary` |
| `--mo-list-segmented-gap` | space between segments | `2dp` |
| `--mo-list-container-shape` | container | `--mo-shape-corner-large` |
| `--mo-list-list-item-container-shape` | container, standard | `--mo-shape-corner-none` |
| `--mo-list-list-item-container-expressive-shape` | container, segmented | `--mo-shape-corner-extra-small` |
| `--mo-list-list-item-hovered-container-expressive-shape` | hovered, segmented | `--mo-shape-corner-medium` |
| `--mo-list-list-item-focused-container-expressive-shape` | focused, segmented | `--mo-shape-corner-large` |
| `--mo-list-list-item-pressed-container-expressive-shape` | pressed, segmented | `--mo-shape-corner-large` |
| `--mo-list-list-item-leading-image-shape` | leading image, standard | `--mo-shape-corner-none` |
| `--mo-list-list-item-leading-image-expressive-shape` | leading image, segmented | `--mo-shape-corner-small` |
| `--mo-list-list-item-leading-space` | leading space | `--mo-measurement-space200` |
| `--mo-list-list-item-trailing-space` | trailing space | `24dp` |
| `--mo-list-list-item-top-space` | top space | `--mo-measurement-space125` |
| `--mo-list-list-item-bottom-space` | bottom space | `--mo-measurement-space125` |
| `--mo-list-list-item-between-space` | space between parts | `--mo-measurement-space150` |

The values of `--mo-list-container-shape` and `--mo-list-list-item-container-expressive-shape` are mapped from the shape morphing radii, and the values of `--mo-list-list-item-leading-space` and `--mo-list-list-item-trailing-space` from the baseline layout padding. Every other value is in the token file.

The trailing space row takes 24dp for the trailing element's right padding. The token file sets `md.comp.list.list-item.trailing-space` to `--mo-measurement-space200`, which is 16dp, so the measurement and the token file differ and the mapping of the 24dp to this token is inferred.

The label text, supporting text and leading icon sizes follow Material 3's `body-large`, `body-medium` and 24dp (20dp in Expressive) values. The color roles include "Outline variant", and no part is named as using it. Mapping it to the divider is inferred. The `list` view draws no divider. The token file has every other token of the set, including the selected, disabled and dragged states. It is reference data and may be older than the current Material 3 pages: [`docs/m3-tokens/md.comp.list.json`](../../m3-tokens/md.comp.list.json).

## Deviations from Material 3

One deviation, on the key that follows a list item's link. The owner approved it on 2026-12-11. A link stays a native link: Enter opens it, and Space scrolls.

- **What the tab prints:** the [Accessibility tab](https://m3.material.io/components/lists/accessibility), under **Focus**, **Single-action lists**, says: "All list items must be able to be activated using the Space or Enter key." Its **Keyboard navigation** table lists **Space or Enter** with the action **To select a list item not yet selected**.
- **What Morpheme does:** a list item with a `url` is a native link. Enter follows it, and Space does not.
- **Why:** a native link keeps the browser's and the screen reader's own behavior, and Space on a link scrolls the page. Making Space follow the link would need script that replaces that behavior.

## Read more

- [Token file](../../m3-tokens/md.comp.list.json): the List tokens as exported from Material 3.
- [Design tokens](../../foundations/design-tokens.md): how `--mo-` names are made.
- [Lists specs](https://m3.material.io/components/lists/specs) in Material Design 3: anatomy, states, measurements and tokens.
- [Lists accessibility](https://m3.material.io/components/lists/accessibility) in Material Design 3: keyboard navigation for single-action lists.
