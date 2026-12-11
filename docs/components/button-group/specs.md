# Button group specs

A button group's specs list its anatomy, its states, its measurements, the fields it reads and the tokens a theme fills.

```block
"@type": ItemList
view: buttons
itemListElement:
  - name: Get started
    url: /get-started/
  - name: Pricing
    url: /pricing/
```

Each section says which part of the [Specs tab on m3.material.io](https://m3.material.io/components/button-groups/specs) it comes from. A statement marked Morpheme is Morpheme's own, not the tab's.

## Variants and configurations

The Specs tab prints two variants, and for both of them these configurations (Material 3, Specs tab, Variants and Configurations):

| Category | Configuration |
| :--- | :--- |
| Variant | Standard button group, Connected button group |
| Size | XS, S, M, L, XL |
| Default shape | Round, square |
| Selection | Single-select, multi-select, selection-required |

The tab prints an M3 column and an M3 Expressive column. The table above lists what the Expressive column prints. Morpheme: none of these is stored. The theme chooses the variant, the size and the default shape, and the `buttons` view stores no selection. See [What it reads](#what-it-reads).

## Anatomy

From **Anatomy**: button groups are invisible containers that add padding between buttons and modify button shape. They don't contain any buttons by default. The tab prints one part, the container.

| Part | Read from |
| :--- | :--- |
| Container | |

The tab's "Common layouts" are label buttons, label buttons and icon buttons, extra small icon buttons, and large icon buttons.

## Color

From **Color**: button groups have no color properties. They can use the default button or toggle button color styles, like filled, tonal and outlined (the tab's examples are labelled Filled, Tonal, Outlined and Elevated). The tab says to avoid standard icon buttons or text buttons, as they have no container treatment.

Morpheme: the color style is a property of each button. The `buttons` view stores none, so the theme chooses it. See [What it reads](#what-it-reads).

## Selection and activation

From **Selection & activation**:

- Standard button groups add interaction between adjacent buttons when a button is selected or activated. This interaction changes the width, shape and padding of the selected or activated button, which adjusts the width of buttons directly next to it.
- Connected button groups don't add any interaction between buttons when selected or activated. They only affect the shape of the button being selected or activated.

## States

From **States**. The tab prints four groups of states, each as images of the same buttons:

| Group | States the tab lists | What the tab says |
| :--- | :--- | :--- |
| Standard button group | Enabled, Disabled, Hovered, Focused, Pressed | "When a button is pressed, standard button groups modify the width and shape of that button and adjacent buttons." |
| Standard button group, toggle button selected | Enabled, Disabled, Hovered, Focused, Pressed | "When a toggle button is selected in a standard button group, its shape should change between square and round. The color should change according to the button specs." |
| Connected button group, unselected | Enabled, Disabled, Hovered, Focused, Pressed | "Connected button groups have different shape changes than standard button groups. Selecting a button does not affect adjacent buttons." |
| Connected button group, selected | Enabled, Hovered, Focused, Pressed | The tab prints no sentence for this group. |

The selected group of the connected variant lists no Disabled state.

Morpheme: the `buttons` view draws links and stores no selection, so a drawn button can be enabled, hovered, focused and pressed. A link can't be disabled, and no button is selected, so the view doesn't draw the disabled and selected states.

## Measurements

From **Measurements**.

### Standard button group

Standard groups apply padding between all buttons. The amount of padding changes based on button size to ensure a minimum accessible target size of 48dp.

| Size | Inner padding | Container height (token set) |
| :--- | :--- | :--- |
| XS | 18dp | 32dp |
| S | 12dp | 40dp |
| M | 8dp | 56dp |
| L | 8dp | 96dp |
| XL | 8dp | 136dp |

### Connected button group

For all connected button groups, use 2dp padding. The tab says this provides visual consistency at scale.

- Round connected button group: the inner padding is 2dp at every size. The outer shape is fully round, and the inner shape remains square with the corner sizes in the table below.
- Square connected button group: the inner padding is 2dp at every size. The outer shape has the corner sizes in the table below.

| Size | Corner size | Inner corner size (token set) | Container height (token set) |
| :--- | :--- | :--- | :--- |
| XS | 4dp | 8dp | 32dp |
| S | 8dp | 8dp | 40dp |
| M | 8dp | 8dp | 56dp |
| L | 16dp | 16dp | 96dp |
| XL | 20dp | 20dp | 136dp |

The tab prints 4dp for XS under Measurements and 8dp for the XS inner corner size in its token set. The page prints both, and the tab doesn't say which one is meant.

Extra small and small connected button groups have 48dp target areas and a minimum width of 48dp.

### Density

From **Density**: button groups adapt to the height of the buttons inside, including when density is applied.

## What it reads

The `buttons` view reads the fields every item shares. An item with a more specific type keeps its extra fields, and the view doesn't draw them. See [Collections](../../develop/collections.md#items).

| Field | Part | If missing |
| :--- | :--- | :--- |
| `name` | the button's label | (always set) |
| `url` | the button is a link to this address | |
| `icon` | an icon before the label | a label-only button |

Morpheme: these parts are what the stored data has a field for. The data model has no field for a button's color style, size, shape, selection, an icon-only button or an overflow menu, so the view stores and draws none of them. The theme chooses the color style, the size, the shape and the variant. This isn't a deviation, because drawing some of the parts doesn't contradict the Specs tab. See [Deviations from Material 3](#deviations-from-material-3).

## Tokens

The Specs tab prints one token set per variant and size, and says the tokens are organized by size. It also says to go to the button and icon button pages to view their tokens. Each set is the tab's "Button group standard - Size - …" or "Button group connected - Size - …".

A token name follows [Design tokens](../../foundations/design-tokens.md): `md.comp.button-group.standard.xsmall.container.height` becomes `--mo-button-group-standard-xsmall-container-height`. The names are made from the token file [`docs/m3-tokens/`](../../m3-tokens/), which has one file per set, for example `md.comp.button-group.standard.xsmall.json`.

The tab prints the values below as text, except where the Source says "token file". The names come from the token file, so some of them differ from the tab's own words. For standard, the tab prints "pressed motion spring dampening", "pressed motion spring stiffness" and "pressed width multiplier", and the page uses `pressed-item-width-motion-spring-dampening`, `pressed-item-width-motion-spring-stiffness` and `pressed-item-width-multiplier`. For connected, the tab prints "space between buttons" and "inner corner size", and the page uses `between-space` and `inner-corner-corner-size`, with the pressed and selected variants of the latter. The pairing of the Measurements corner sizes with the token sets' inner corner sizes is mapped from the tab. The container shape is a swatch on the tab, so its value comes from the token file.

### Standard button group

| Token | Value | Source |
| :--- | :--- | :--- |
| `--mo-button-group-standard-xsmall-container-height` | 32dp | Specs tab, standard XS |
| `--mo-button-group-standard-xsmall-pressed-item-width-motion-spring-dampening` | 0.9 | Specs tab, standard XS |
| `--mo-button-group-standard-xsmall-pressed-item-width-motion-spring-stiffness` | 1400 | Specs tab, standard XS |
| `--mo-button-group-standard-xsmall-pressed-item-width-multiplier` | 15% | Specs tab, standard XS |
| `--mo-button-group-standard-xsmall-between-space` | 18dp | Specs tab, standard XS |
| `--mo-button-group-standard-small-container-height` | 40dp | Specs tab, standard S |
| `--mo-button-group-standard-small-pressed-item-width-motion-spring-dampening` | 0.9 | Specs tab, standard S |
| `--mo-button-group-standard-small-pressed-item-width-motion-spring-stiffness` | 1400 | Specs tab, standard S |
| `--mo-button-group-standard-small-pressed-item-width-multiplier` | 15% | Specs tab, standard S |
| `--mo-button-group-standard-small-between-space` | 12dp | Specs tab, standard S |
| `--mo-button-group-standard-medium-container-height` | 56dp | Specs tab, standard M |
| `--mo-button-group-standard-medium-pressed-item-width-motion-spring-dampening` | 0.9 | Specs tab, standard M |
| `--mo-button-group-standard-medium-pressed-item-width-motion-spring-stiffness` | 1400 | Specs tab, standard M |
| `--mo-button-group-standard-medium-pressed-item-width-multiplier` | 15% | Specs tab, standard M |
| `--mo-button-group-standard-medium-between-space` | 8dp | Specs tab, standard M |
| `--mo-button-group-standard-large-container-height` | 96dp | Specs tab, standard L |
| `--mo-button-group-standard-large-pressed-item-width-motion-spring-dampening` | 0.9 | Specs tab, standard L |
| `--mo-button-group-standard-large-pressed-item-width-motion-spring-stiffness` | 1400 | Specs tab, standard L |
| `--mo-button-group-standard-large-pressed-item-width-multiplier` | 15% | Specs tab, standard L |
| `--mo-button-group-standard-large-between-space` | 8dp | Specs tab, standard L |
| `--mo-button-group-standard-xlarge-container-height` | 136dp | Specs tab, standard XL |
| `--mo-button-group-standard-xlarge-pressed-item-width-motion-spring-dampening` | 0.9 | Specs tab, standard XL |
| `--mo-button-group-standard-xlarge-pressed-item-width-motion-spring-stiffness` | 1400 | Specs tab, standard XL |
| `--mo-button-group-standard-xlarge-pressed-item-width-multiplier` | 15% | Specs tab, standard XL |
| `--mo-button-group-standard-xlarge-between-space` | 8dp | Specs tab, standard XL |

### Connected button group

| Token | Value | Source |
| :--- | :--- | :--- |
| `--mo-button-group-connected-xsmall-container-height` | 32dp | Specs tab, connected XS |
| `--mo-button-group-connected-xsmall-between-space` | 2dp | Specs tab, connected XS |
| `--mo-button-group-connected-xsmall-container-shape` | `--mo-shape-corner-full` | token file |
| `--mo-button-group-connected-xsmall-inner-corner-corner-size` | 8dp | Specs tab, connected XS |
| `--mo-button-group-connected-xsmall-pressed-inner-corner-corner-size` | 4dp | Specs tab, connected XS |
| `--mo-button-group-connected-xsmall-selected-inner-corner-corner-size` | 50% | Specs tab, connected XS |
| `--mo-button-group-connected-small-container-height` | 40dp | Specs tab, connected S |
| `--mo-button-group-connected-small-between-space` | 2dp | Specs tab, connected S |
| `--mo-button-group-connected-small-container-shape` | `--mo-shape-corner-full` | token file |
| `--mo-button-group-connected-small-inner-corner-corner-size` | 8dp | Specs tab, connected S |
| `--mo-button-group-connected-small-pressed-inner-corner-corner-size` | 4dp | Specs tab, connected S |
| `--mo-button-group-connected-small-selected-inner-corner-corner-size` | 50% | Specs tab, connected S |
| `--mo-button-group-connected-medium-container-height` | 56dp | Specs tab, connected M |
| `--mo-button-group-connected-medium-between-space` | 2dp | Specs tab, connected M |
| `--mo-button-group-connected-medium-container-shape` | `--mo-shape-corner-full` | token file |
| `--mo-button-group-connected-medium-inner-corner-corner-size` | 8dp | Specs tab, connected M |
| `--mo-button-group-connected-medium-pressed-inner-corner-corner-size` | 4dp | Specs tab, connected M |
| `--mo-button-group-connected-medium-selected-inner-corner-corner-size` | 50% | Specs tab, connected M |
| `--mo-button-group-connected-large-container-height` | 96dp | Specs tab, connected L |
| `--mo-button-group-connected-large-between-space` | 2dp | Specs tab, connected L |
| `--mo-button-group-connected-large-container-shape` | `--mo-shape-corner-full` | token file |
| `--mo-button-group-connected-large-inner-corner-corner-size` | 16dp | Specs tab, connected L |
| `--mo-button-group-connected-large-pressed-inner-corner-corner-size` | 12dp | Specs tab, connected L |
| `--mo-button-group-connected-large-selected-inner-corner-corner-size` | 50% | Specs tab, connected L |
| `--mo-button-group-connected-xlarge-container-height` | 136dp | Specs tab, connected XL |
| `--mo-button-group-connected-xlarge-between-space` | 2dp | Specs tab, connected XL |
| `--mo-button-group-connected-xlarge-container-shape` | `--mo-shape-corner-full` | token file |
| `--mo-button-group-connected-xlarge-inner-corner-corner-size` | 20dp | Specs tab, connected XL |
| `--mo-button-group-connected-xlarge-pressed-inner-corner-corner-size` | 16dp | Specs tab, connected XL |
| `--mo-button-group-connected-xlarge-selected-inner-corner-corner-size` | 50% | Specs tab, connected XL |

## Deviations from Material 3

One deviation, on the key that follows a button's link. The owner approved it on 2026-12-11. A link stays a native link: Enter opens it, and Space scrolls.

- **What the tab prints:** the [Accessibility tab](https://m3.material.io/components/button-groups/accessibility), under **Keyboard navigation**, lists the keys **Space or Enter** with the action **Activate a focused button**.
- **What Morpheme does:** each button is a native link. Enter follows it, and Space does not.
- **Why:** a native link keeps the browser's and the screen reader's own behavior, and Space on a link scrolls the page. Making Space follow the link would need script that replaces that behavior.
