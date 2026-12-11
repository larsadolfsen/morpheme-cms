# Button group specs

A button group's specs list its anatomy, its states, its measurements, the fields it reads and its tokens.

```block
"@type": ItemList
view: buttons
itemListElement:
  - name: Get started
    url: /get-started/
  - name: Pricing
    url: /pricing/
```

## Variants

| Variant                | M3                             | M3 Expressive |
| :--------------------- | :----------------------------- | :------------ |
| Standard button group  | --                             | Available     |
| Connected button group | Available as segmented button  | Available     |

## Configurations

Both variants have these configurations:

| Category      | Configuration                                   | M3                            | M3 Expressive |
| :------------ | :---------------------------------------------- | :---------------------------- | :------------ |
| Size          | XS, S, M, L, XL                                 | --                            | Available     |
| Default shape | Round, square                                   | --                            | Available     |
| Selection     | Single-select, multi-select, selection-required | Available as segmented button | Available     |

Morpheme's choice: a writer picks the variant with `variant`, `standard` or `connected`, and `standard` is the variant when none is picked. The `buttons` view draws every button at the small size with the round shape, and no button is a toggle. The button group component, `mo-button-group`, also takes a selection of one, any number or exactly one. See [What it reads](#what-it-reads).

## Anatomy

Button groups are invisible containers that add padding between buttons and modify button shape. They don't contain any buttons by default. The only part is the container.

The common layouts are label buttons, label buttons and icon buttons, extra small icon buttons, and large icon buttons.

## Color

Button groups have no color properties. They can use the default button or toggle button color styles, like filled, tonal and outlined (the examples are labelled Filled, Tonal, Outlined and Elevated). Avoid standard icon buttons or text buttons, as they have no container treatment.

Morpheme's choice: the color style is a property of each button. A writer picks it for each button of the `buttons` view: filled, tonal, outlined or text. See [What it reads](#what-it-reads).

## Selection and activation

- Standard button groups add interaction between adjacent buttons when a button is selected or activated. This interaction changes the width, shape and padding of the selected or activated button, which adjusts the width of buttons directly next to it.
- Connected button groups don't add any interaction between buttons when selected or activated. They only affect the shape of the button being selected or activated.

## States

There are four groups of states, each shown as images of the same buttons:

| Group                                         | States                                       | Description                                                                                                                                                             |
| :-------------------------------------------- | :------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Standard button group                         | Enabled, Disabled, Hovered, Focused, Pressed | "When a button is pressed, standard button groups modify the width and shape of that button and adjacent buttons."                                                      |
| Standard button group, toggle button selected | Enabled, Disabled, Hovered, Focused, Pressed | "When a toggle button is selected in a standard button group, its shape should change between square and round. The color should change according to the button specs." |
| Connected button group, unselected            | Enabled, Disabled, Hovered, Focused, Pressed | "Connected button groups have different shape changes than standard button groups. Selecting a button does not affect adjacent buttons."                                |
| Connected button group, selected              | Enabled, Hovered, Focused, Pressed           | No description.                                                                                                                                                         |

The selected group of the connected variant lists no Disabled state.

Morpheme's choice: the `buttons` view draws links and no button is a toggle, so a drawn button can be enabled, hovered, focused and pressed. A link can't be disabled and no button is selected, so the view draws no disabled state and no selected state.

## Measurements

### Standard button group

Standard groups apply padding between all buttons. The amount of padding changes based on button size to ensure a minimum accessible target size of 48dp.

| Size | Inner padding | Container height (token set) |
| :--- | :------------ | :--------------------------- |
| XS   | 18dp          | 32dp                         |
| S    | 12dp          | 40dp                         |
| M    | 8dp           | 56dp                         |
| L    | 8dp           | 96dp                         |
| XL   | 8dp           | 136dp                        |

### Connected button group

For all connected button groups, use 2dp padding. This provides visual consistency at scale.

- Round connected button group: the inner padding is 2dp at every size. The outer shape is fully round, and the inner shape remains square with the corner sizes in the table below.
- Square connected button group: the inner padding is 2dp at every size. The outer shape has the corner sizes in the table below.

| Size | Corner size | Inner corner size (token set) | Container height (token set) |
| :--- | :---------- | :---------------------------- | :--------------------------- |
| XS   | 4dp         | 8dp                           | 32dp                         |
| S    | 8dp         | 8dp                           | 40dp                         |
| M    | 8dp         | 8dp                           | 56dp                         |
| L    | 16dp        | 16dp                          | 96dp                         |
| XL   | 20dp        | 20dp                          | 136dp                        |

The XS corner size is 4dp in the measurements and the XS inner corner size is 8dp in the token set. The page lists both, and Material 3 doesn't say which one is meant.

Extra small and small connected button groups have 48dp target areas and a minimum width of 48dp.

### Density

Button groups adapt to the height of the buttons inside, including when density is applied.

## What it reads

The `buttons` view reads the fields every item shares and draws each button as its own `mo-button` in a row, `mo-block-buttons`, with no group around them. An item with a more specific type keeps its extra fields, and the view doesn't draw them. See [Collections](../../develop/collections.md#items).

| Field  | Part                                                             | If missing                                        |
| :----- | :--------------------------------------------------------------- | :------------------------------------------------ |
| `name` | the button's label                                               | (always set)                                      |
| `url`  | the button is a link to this address                             | a link with an empty address, which points to the page it is on |
| `icon` | an icon before the label, or after it when it is `arrow_forward` | a label-only button                               |

Morpheme's choice: these parts are what the stored data has a field for. The view draws every button at the small size with the round shape, and it draws no selection, no icon-only button and no overflow menu. A writer picks each button's kind (filled, tonal, outlined or text) and the group's `variant`; when no variant is picked, it is `standard`.

## Tokens

Material 3 has one token set per variant and size, and organizes the tokens by size. Go to the button and icon button pages to view their tokens. Each set is named "Button group standard - Size - …" or "Button group connected - Size - …".

A token name follows [Design tokens](../../foundations/design-tokens.md): `md.comp.button-group.standard.xsmall.container.height` becomes `--mo-button-group-standard-xsmall-container-height`. The names are made from the token file [`docs/m3-tokens/`](../../m3-tokens/), which has one file per set, for example `md.comp.button-group.standard.xsmall.json`.

The container shape value comes from the token file, because Material 3 shows it as a swatch. The token file names some tokens differently from Material 3's wording. For standard, Material 3 calls them "pressed motion spring dampening", "pressed motion spring stiffness" and "pressed width multiplier", and the page uses `pressed-item-width-motion-spring-dampening`, `pressed-item-width-motion-spring-stiffness` and `pressed-item-width-multiplier`. For connected, Material 3 calls them "space between buttons" and "inner corner size", and the page uses `between-space` and `inner-corner-corner-size`, with the pressed and selected variants of the latter. The pairing of the measurement corner sizes with the token sets' inner corner sizes is inferred.

### Standard button group

| Token                                                                          | Value |
| :----------------------------------------------------------------------------- | :---- |
| `--mo-button-group-standard-xsmall-container-height`                           | 32dp  |
| `--mo-button-group-standard-xsmall-pressed-item-width-motion-spring-dampening` | 0.9   |
| `--mo-button-group-standard-xsmall-pressed-item-width-motion-spring-stiffness` | 1400  |
| `--mo-button-group-standard-xsmall-pressed-item-width-multiplier`              | 15%   |
| `--mo-button-group-standard-xsmall-between-space`                              | 18dp  |
| `--mo-button-group-standard-small-container-height`                            | 40dp  |
| `--mo-button-group-standard-small-pressed-item-width-motion-spring-dampening`  | 0.9   |
| `--mo-button-group-standard-small-pressed-item-width-motion-spring-stiffness`  | 1400  |
| `--mo-button-group-standard-small-pressed-item-width-multiplier`               | 15%   |
| `--mo-button-group-standard-small-between-space`                               | 12dp  |
| `--mo-button-group-standard-medium-container-height`                           | 56dp  |
| `--mo-button-group-standard-medium-pressed-item-width-motion-spring-dampening` | 0.9   |
| `--mo-button-group-standard-medium-pressed-item-width-motion-spring-stiffness` | 1400  |
| `--mo-button-group-standard-medium-pressed-item-width-multiplier`              | 15%   |
| `--mo-button-group-standard-medium-between-space`                              | 8dp   |
| `--mo-button-group-standard-large-container-height`                            | 96dp  |
| `--mo-button-group-standard-large-pressed-item-width-motion-spring-dampening`  | 0.9   |
| `--mo-button-group-standard-large-pressed-item-width-motion-spring-stiffness`  | 1400  |
| `--mo-button-group-standard-large-pressed-item-width-multiplier`               | 15%   |
| `--mo-button-group-standard-large-between-space`                               | 8dp   |
| `--mo-button-group-standard-xlarge-container-height`                           | 136dp |
| `--mo-button-group-standard-xlarge-pressed-item-width-motion-spring-dampening` | 0.9   |
| `--mo-button-group-standard-xlarge-pressed-item-width-motion-spring-stiffness` | 1400  |
| `--mo-button-group-standard-xlarge-pressed-item-width-multiplier`              | 15%   |
| `--mo-button-group-standard-xlarge-between-space`                              | 8dp   |

### Connected button group

| Token                                                                  | Value                    |
| :--------------------------------------------------------------------- | :----------------------- |
| `--mo-button-group-connected-xsmall-container-height`                  | 32dp                     |
| `--mo-button-group-connected-xsmall-between-space`                     | 2dp                      |
| `--mo-button-group-connected-xsmall-container-shape`                   | `--mo-shape-corner-full` |
| `--mo-button-group-connected-xsmall-inner-corner-corner-size`          | 8dp                      |
| `--mo-button-group-connected-xsmall-pressed-inner-corner-corner-size`  | 4dp                      |
| `--mo-button-group-connected-xsmall-selected-inner-corner-corner-size` | 50%                      |
| `--mo-button-group-connected-small-container-height`                   | 40dp                     |
| `--mo-button-group-connected-small-between-space`                      | 2dp                      |
| `--mo-button-group-connected-small-container-shape`                    | `--mo-shape-corner-full` |
| `--mo-button-group-connected-small-inner-corner-corner-size`           | 8dp                      |
| `--mo-button-group-connected-small-pressed-inner-corner-corner-size`   | 4dp                      |
| `--mo-button-group-connected-small-selected-inner-corner-corner-size`  | 50%                      |
| `--mo-button-group-connected-medium-container-height`                  | 56dp                     |
| `--mo-button-group-connected-medium-between-space`                     | 2dp                      |
| `--mo-button-group-connected-medium-container-shape`                   | `--mo-shape-corner-full` |
| `--mo-button-group-connected-medium-inner-corner-corner-size`          | 8dp                      |
| `--mo-button-group-connected-medium-pressed-inner-corner-corner-size`  | 4dp                      |
| `--mo-button-group-connected-medium-selected-inner-corner-corner-size` | 50%                      |
| `--mo-button-group-connected-large-container-height`                   | 96dp                     |
| `--mo-button-group-connected-large-between-space`                      | 2dp                      |
| `--mo-button-group-connected-large-container-shape`                    | `--mo-shape-corner-full` |
| `--mo-button-group-connected-large-inner-corner-corner-size`           | 16dp                     |
| `--mo-button-group-connected-large-pressed-inner-corner-corner-size`   | 12dp                     |
| `--mo-button-group-connected-large-selected-inner-corner-corner-size`  | 50%                      |
| `--mo-button-group-connected-xlarge-container-height`                  | 136dp                    |
| `--mo-button-group-connected-xlarge-between-space`                     | 2dp                      |
| `--mo-button-group-connected-xlarge-container-shape`                   | `--mo-shape-corner-full` |
| `--mo-button-group-connected-xlarge-inner-corner-corner-size`          | 20dp                     |
| `--mo-button-group-connected-xlarge-pressed-inner-corner-corner-size`  | 16dp                     |
| `--mo-button-group-connected-xlarge-selected-inner-corner-corner-size` | 50%                      |

## Deviations from Material 3

One deviation, on the key that follows a button's link. The owner approved it on 2026-12-11. A link stays a native link: Enter opens it, and Space scrolls.

- **What the tab prints:** the [Accessibility tab](https://m3.material.io/components/button-groups/accessibility), under **Keyboard navigation**, lists the keys **Space or Enter** with the action **Activate a focused button**.
- **What Morpheme does:** each button is a native link. Enter follows it, and Space does not.
- **Why:** a native link keeps the browser's and the screen reader's own behavior, and Space on a link scrolls the page. Making Space follow the link would need script that replaces that behavior.

## Read more

- [Button groups specs](https://m3.material.io/components/button-groups/specs) in Material Design 3: anatomy, states, measurements and tokens.
