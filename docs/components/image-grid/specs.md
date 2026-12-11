# Image grid specs

An image grid's specs list the element it is, its anatomy, its states, its measurements, the fields it reads and the Card tokens a theme maps to it.

```block
"@type": ItemList
view: image-grid
name: Our work
url: /work/
itemListElement:
  - name: Harbor
    description: A morning at the old harbor.
    image: /media/harbor.webp
    url: /work/harbor/
```

Material 3 has no Image grid, so there is no Image grid tab to quote. The parts below come from the four tabs of [Cards on m3.material.io](https://m3.material.io/components/cards), read in a browser, and each claim names its tab. A statement marked Morpheme is Morpheme's own, and a value marked inferred is mapped by Morpheme from what a tab prints.

## The element it is

Morpheme builds the image grid from the HTML element it is, a list of figures, and takes only measurements, colors and states from the Card. These are Morpheme's own statements.

| Part | HTML element |
| :--- | :--- |
| The grid | `ul` with class `mo-image-grid`, and the `ItemList`'s `name` as its `aria-label` |
| An item | `li` |
| An item's picture and caption | `figure` with an `img` and a `figcaption` |
| An item that has a `url` | an `a` around the `figure` |
| The `ItemList`'s `url` | an `a` with the text "Show all" after the grid |

The class `mo-image-grid` is approved by the Project Lead. The grid has no variants, so it has no `mo-is-*` modifiers and no variant pages.

## Anatomy

From the **Anatomy** section of the [Guidelines tab for Cards](https://m3.material.io/components/cards/guidelines):

| Card part | What the tab prints | Image grid |
| :--- | :--- | :--- |
| Container | "The card container is the only required element of a card." It holds all the card's elements, and elevation is expressed by the container. | Not drawn. The `li` holds the item and has no color or elevation. |
| Image | "Cards can include photos, illustrations, and other graphics, such as weather icons." | The `img`, from `image`. |
| Headline | "Headline text often communicates the subject of the card, such as the name of a photo album or article." | The caption's title, from `name` (inferred). |
| Supporting text | "Supporting text includes body content, such as an article summary or a restaurant description." | The caption's text, from `description` (inferred). |
| Subhead | "Smaller text elements, such as an article byline or a tagged location." | Not drawn. The data model has no field for it. |
| Button | Cards can include buttons for actions. | Not drawn. |

The tab doesn't say which of an item's fields is the headline or the supporting text, so the mapping from `name` and `description` is inferred.

## Parts Morpheme draws

Drawn from the stored data:

- The grid, from the `ItemList`.
- An item's `image`.
- A caption, from `name` and `description`.
- A link, from `url`: the whole item is the link.

Not drawn, because the data model has no field for them, or the tab advises against them:

- A card container, a divider or a thumbnail.
- Video in an item.
- Buttons, icon buttons, selection controls and an overflow menu.
- Text or icons on the image. The Guidelines tab says it "isn't recommended to place text or icons on images", so the caption sits under the image.
- A filter or a sort. The Guidelines tab says filter or sort options "should be placed outside of the card collection", and the data model has no field for one.

## What it reads

| Field | Part | If missing |
| :--- | :--- | :--- |
| `image` | the `img` | the item has no picture |
| `name` | the caption's title | no title |
| `description` | the caption's text | no text |
| `url` | the item is a link | a plain item, with no link and no states |

The `ItemList` itself has two fields the image grid reads. They are Morpheme's own statements, not the tab's.

| `ItemList` field | Drawn as | If missing |
| :--- | :--- | :--- |
| `name` | the grid's accessible name (`aria-label`) | the grid has no label |
| `url` | a "Show all" link after the grid | no link |

An item with a more specific type keeps its extra fields, and the `image-grid` view doesn't draw them. See [Collections](../../develop/collections.md#items). An item's alternative text is the `description` of its image's media record, and an image without one is decorative. See [Data](../../develop/data.md#references).

The columns and the aspect ratio are not stored. The theme chooses the number of columns, as it chooses a carousel's layout. The `width` and `height` of the image's media record give each image's own aspect ratio, which a theme can use to reserve its space. See [Data](../../develop/data.md#references).

## States

The Specs tab for Cards prints these states for each card variant: enabled, disabled, hovered, focused, pressed and dragged.

- Morpheme: an item with a `url` is a link and has the hovered, focused and pressed states. The grid takes them from the Card, as a directly actionable card has them.
- Morpheme: an item without a `url` stays in its enabled state. The Accessibility tab says non-actionable cards don't ripple and have no hover state.
- Morpheme: the data model has no field that disables an item, and a published page doesn't reorder items, so the disabled and dragged states are not used.

The Accessibility tab, Interaction & style, prints the pointer states of a directly actionable card: a touch ripple when tapped, a hover state that is a visual cue that the element is interactive, and a ripple when clicked.

## Measurements

From the **Measurements** section of the [Specs tab for Cards](https://m3.material.io/components/cards/specs):

| Attribute | What the tab prints | Image grid |
| :--- | :--- | :--- |
| Shape | 12dp corner radius | The image's corners, `--mo-shape-corner-medium` (inferred) |
| Left and right padding | 16dp | Not used. The grid has no container, so an item has no padding. |
| Padding between cards | 8dp max | The gap between items is at most 8dp (inferred) |
| Label text alignment | Start-aligned | The caption is start-aligned |

The tab prints no number of columns and no aspect ratio for a grid. The Guidelines tab, under Column-based layouts, says to "use multiple columns to display content" on large screens, and to stretch components to the full width of the screen on mobile. See [Guidelines](guidelines.md#adapting-to-the-screen).

## Tokens

Image grid has no tokens of its own, and no `--mo-image-grid-` tokens. A theme maps tokens of the Card's Filled set to the grid. Every mapping below is inferred, because no tab names an image grid.

The names follow [Design tokens](../../foundations/design-tokens.md): `md.comp.filled-card.hover.state-layer.opacity` becomes `--mo-filled-card-hover-state-layer-opacity`. The values are the ones the Specs tab prints for the Filled card under **Light, Default** (read in the tab's token viewer). The tab prints the container shape as a graphic, so its role comes from the token file [`docs/m3-tokens/md.comp.filled-card.json`](../../m3-tokens/md.comp.filled-card.json) and the 12dp from the Measurements table above. I read only the Filled card's token set, so the Elevated and Outlined sets may differ.

| Token | Used for | Role (token file) | Value | Source of the value |
| :--- | :--- | :--- | :--- | :--- |
| `--mo-filled-card-container-shape` | the image's corners | `--mo-shape-corner-medium` | 12dp | Specs tab, Measurements |
| `--mo-filled-card-hover-state-layer-color` | hovered link | `--mo-color-on-surface` | `#1D1B20` | Specs tab, Light, Default |
| `--mo-filled-card-hover-state-layer-opacity` | hovered link | `--mo-state-hover-state-layer-opacity` | `0.08` | Specs tab, Light, Default |
| `--mo-filled-card-focus-indicator-color` | focused link | `--mo-color-secondary` | `#625B71` | Specs tab, Light, Default |
| `--mo-filled-card-focus-indicator-thickness` | focused link | `--mo-state-focus-indicator-thickness` | `3dp` | Specs tab, Light, Default |
| `--mo-filled-card-focus-indicator-outline-offset` | focused link | `--mo-state-focus-indicator-outer-offset` | `2dp` | Specs tab, Light, Default |
| `--mo-filled-card-focus-state-layer-color` | focused link | `--mo-color-on-surface` | `#1D1B20` | Specs tab, Light, Default |
| `--mo-filled-card-focus-state-layer-opacity` | focused link | `--mo-state-focus-state-layer-opacity` | `0.1` | Specs tab, Light, Default |
| `--mo-filled-card-pressed-state-layer-color` | pressed link | `--mo-color-on-surface` | `#1D1B20` | Specs tab, Light, Default |
| `--mo-filled-card-pressed-state-layer-opacity` | pressed link | `--mo-state-pressed-state-layer-opacity` | `0.1` | Specs tab, Light, Default |

The tab labels the focus indicator's last token "Filled card focus indicator offset", and the token file names it `md.comp.filled-card.focus.indicator.outline.offset`. The page uses the token file's name, as the [Card page](../card/filled.md) does.

## Deviations from Material 3

None. Material 3 has no Image grid, and the grid is built from Card parts as [Collections](../../develop/collections.md#views) says.
