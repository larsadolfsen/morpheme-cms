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

A list item has these parts (Material 3, Specs tab). The container and the label text are required.

| Part | Required | Read from |
| :--- | :--- | :--- |
| Container | yes | |
| Label text | yes | `name` |
| Supporting text | no | `description` |
| Leading icon | no | `icon` |
| Leading media (image or video) | no | `image` |
| Overline | no | |
| Trailing text | no | |
| Trailing icon | no | |
| Leading avatar | no | |
| Divider | no | |

## Parts Morpheme draws

Material 3 lists the optional parts above (Material 3, Specs tab). Morpheme draws the parts its stored data has a field for, which is a subset of them.

| Drawn from stored data | Field |
| :--- | :--- |
| Label text | `name` |
| Supporting text | `description` |
| Leading icon or leading image | `icon` or `image` |
| Link (the whole item) | `url` |

Not drawn, because the data model has no field for them: overline, trailing text, trailing icon, leading avatar, selection controls, secondary actions, swipe and selection. A divider is also not drawn. The Expressive list separates its segments with the segment gap, and the Baseline list draws no separator. This isn't a deviation, because drawing some of the optional parts doesn't contradict the Specs tab.

Material 3 also describes slots, which are the leading, content and trailing areas. They need custom code, and the content slot is the largest (Material 3, Specs tab). Badges aren't supported on the web (Material 3, Specs tab).

## What it reads

An item with a more specific type keeps its extra fields, and the `list` view doesn't draw them. See [Collections](../../develop/collections.md#items).

| Field | Part | If missing |
| :--- | :--- | :--- |
| `name` | label text | (always set) |
| `description` | supporting text | one-line item |
| `icon` | leading icon | no leading part |
| `image` | leading image | no leading part |
| `url` | the item is a link | a plain item |

## States

The Specs tab lists these states, each with an unselected and a selected form: enabled, disabled, hovered, focused, pressed and dragged (Material 3, Specs tab). A drawn `list` item can be enabled, hovered, focused and pressed. This is Morpheme's statement: the `list` view stores no selection, and it doesn't reorder items, so it doesn't draw the disabled, dragged and selected states.

Expressive lists change shape with the state. The Specs tab prints only these two shapes (Material 3, Specs tab, Shape morphing):

- "Unselected list items have a 4dp inner corner radius, and 16dp outer corner radius"
- "Selected list items have a 16dp corner radius all around"

The corner radius of each other state is in [`docs/m3-tokens/md.comp.list.json`](../../m3-tokens/md.comp.list.json), Material 3's own token export, and not on the tab. Hovered is 12dp there, and focused, pressed and dragged are 16dp. Material 3's token viewer shows shapes as swatches without numbers.

## Measurements

| Part | Value | Source |
| :--- | :--- | :--- |
| Container height | 56dp, 72dp or 88dp, set by the tallest element | Overview tab |
| Label left padding | 16dp | Specs tab, Baseline layout |
| Leading element left padding | 16dp | Specs tab, Baseline layout |
| Trailing element left padding | 16dp | Specs tab, Baseline layout |
| Trailing element right padding | 24dp | Specs tab, Baseline layout |
| Targets | 48dp | Specs tab, Baseline layout |
| Top and bottom space | 10dp | token JSON |
| Space between parts | 12dp | token JSON |
| Gap between segments | 2dp | token JSON |
| Leading icon | 24dp, 20dp in Expressive | token JSON |
| Leading image | 56dp by 56dp | token JSON |

Values marked "token JSON" or "token file" aren't printed as text on the tab, so they come from the token file [`docs/m3-tokens/md.comp.list.json`](../../m3-tokens/md.comp.list.json).

Material 3 sets the height by the tallest element. It middle-aligns the elements, and top-aligns them at 88dp and above or with three or more lines of text (Material 3, Overview tab).

## Tokens

Material 3's List tokens are in two sets, Common and Expand (Material 3, Specs tab). The `md.comp.list` names become `--mo-list-` names. See [Design tokens](../../foundations/design-tokens.md#names). This table is the part the `list` view reads.

| Token | Role | Value in Material 3 | Source |
| :--- | :--- | :--- | :--- |
| `--mo-list-list-item-container-color` | container | `--mo-color-surface` | token file |
| `--mo-list-list-item-segmented-container-color` | container, segmented | `--mo-color-surface` | token file |
| `--mo-list-list-item-label-text-color` | label text | `--mo-color-on-surface` | token file |
| `--mo-list-list-item-supporting-text-color` | supporting text | `--mo-color-on-surface-variant` | token file |
| `--mo-list-list-item-leading-icon-color` | leading icon | `--mo-color-on-surface-variant` | token file |
| `--mo-list-list-item-hover-state-layer-opacity` | hovered state layer | `0.08` | token file |
| `--mo-list-list-item-focus-state-layer-opacity` | focused state layer | `0.1` | token file |
| `--mo-list-list-item-pressed-state-layer-opacity` | pressed state layer | `0.1` | token file |
| `--mo-list-focus-indicator-color` | focus indicator | `--mo-color-secondary` | token file |
| `--mo-list-segmented-gap` | space between segments | `2dp` | token file |
| `--mo-list-container-shape` | container | `--mo-shape-corner-large` | mapped from the Specs tab, Shape morphing |
| `--mo-list-list-item-container-shape` | container, baseline | `--mo-shape-corner-none` | token file |
| `--mo-list-list-item-container-expressive-shape` | container, Expressive | `--mo-shape-corner-extra-small` | mapped from the Specs tab, Shape morphing |
| `--mo-list-list-item-hovered-container-expressive-shape` | hovered, Expressive | `--mo-shape-corner-medium` | token file |
| `--mo-list-list-item-focused-container-expressive-shape` | focused, Expressive | `--mo-shape-corner-large` | token file |
| `--mo-list-list-item-pressed-container-expressive-shape` | pressed, Expressive | `--mo-shape-corner-large` | token file |
| `--mo-list-list-item-leading-image-shape` | leading image, baseline | `--mo-shape-corner-none` | token file |
| `--mo-list-list-item-leading-image-expressive-shape` | leading image, Expressive | `--mo-shape-corner-small` | token file |
| `--mo-list-list-item-leading-space` | leading space | `--mo-measurement-space200` | mapped from the Specs tab, Baseline layout |
| `--mo-list-list-item-trailing-space` | trailing space | `24dp` | mapped from the Specs tab, Baseline layout |
| `--mo-list-list-item-top-space` | top space | `--mo-measurement-space125` | token file |
| `--mo-list-list-item-bottom-space` | bottom space | `--mo-measurement-space125` | token file |
| `--mo-list-list-item-between-space` | space between parts | `--mo-measurement-space150` | token file |

The trailing space row takes the tab's 24dp for the trailing element's right padding. The token file sets `md.comp.list.list-item.trailing-space` to `--mo-measurement-space200`, which is 16dp, so the tab and the token file differ and the mapping of the 24dp to this token is inferred.

The label text, supporting text and leading icon sizes follow Material 3's `body-large`, `body-medium` and 24dp (20dp in Expressive) values. The Specs tab prints a list of color roles that includes "Outline variant", without saying which part uses it. Mapping it to the divider is Morpheme's inference. The `list` view draws no divider. The token file has every other token of the set, including the selected, disabled and dragged states. It is reference data and may be older than the tab: [`docs/m3-tokens/md.comp.list.json`](../../m3-tokens/md.comp.list.json).

## Deviations from Material 3

One deviation, on the key that follows a list item's link. The owner approved it on 2026-12-11. A link stays a native link: Enter opens it, and Space scrolls.

- **What the tab prints:** the [Accessibility tab](https://m3.material.io/components/lists/accessibility), under **Focus**, **Single-action lists**, says: "All list items must be able to be activated using the Space or Enter key." Its **Keyboard navigation** table lists **Space or Enter** with the action **To select a list item not yet selected**.
- **What Morpheme does:** a list item with a `url` is a native link. Enter follows it, and Space does not.
- **Why:** a native link keeps the browser's and the screen reader's own behavior, and Space on a link scrolls the page. Making Space follow the link would need script that replaces that behavior.
