# Image grid specs

An image grid's specs list the element it is, its anatomy, its states, its measurements, the fields it reads and the Card tokens it maps.

```block
"@type": ItemList
view: image-grid
variant: filled
name: Our work
url: /work/
itemListElement:
  - name: Harbor
    description: A morning at the old harbor.
    image: /media/harbor.webp
    url: /work/harbor/
```

Material 3 has no Image grid. The parts below come from the Material 3 Card. A statement marked Morpheme's choice is a decision Morpheme made, and a value marked inferred is mapped by Morpheme from the Card.

## The element it is

Morpheme builds the image grid from the Card, set in a staggered grid. These are Morpheme's choice.

| Part | HTML element |
| :--- | :--- |
| The block | `div` with class `mo-block-imagegrid` |
| The grid | `ul` with classes `mo-staggered-grid mo-block-imagegrid__grid` and, when a writer picks the columns, `data-columns` |
| An item | `li` |
| A card | `a` with classes `mo-card mo-has-media` and the card kind's class, around the image and the lines under it. When a tap doesn't open the image bigger, a `div` with the same classes. |
| The card's image | `span.mo-card__media` with an `img` in a `<picture>`, inside `div.mo-card__media-slot` |
| The card's lines under the image | `div.mo-card__body` with `div.mo-card__subhead` (credit and tags) and `div.mo-card__supporting` (caption) |
| The tag filter | `div.mo-block-imagegrid__filter` with filter chips, hidden until the page's script shows it |

The block's class is `mo-block-imagegrid`. The card kind is `variant`, and its class is `mo-is-filled` (default), `mo-is-elevated` or `mo-is-outlined`. The three kinds are the Card's own variants. See [Overview](overview.md#variants).

## Anatomy

The Card has these parts:

| Card part | What it is | Image grid |
| :--- | :--- | :--- |
| Container | The card container is the only required element of a card. It holds all the card's elements, and elevation is expressed by the container. | The `a.mo-card`, in the picked kind. |
| Image | Cards can include photos, illustrations, and other graphics, such as weather icons. | The `img`, from `image`. |
| Headline | Headline text often communicates the subject of the card, such as the name of a photo album or article. | Not drawn. |
| Supporting text | Supporting text includes body content, such as an article summary or a restaurant description. | The caption, from `description` (inferred). A writer turns it on. |
| Subhead | Smaller text elements, such as an article byline or a tagged location. | The credit and the tags, in one line. A writer turns each on. |
| Button | Cards can include buttons for actions. | Not drawn. |

The Card does not say which of an item's fields is the supporting text, so the mapping from `description` is inferred.

## Parts Morpheme draws

Drawn:

- The grid, from the `ItemList`.
- An item's `image`, to the card's edge, in its own proportions.
- A caption under the image, when a writer turns it on.
- A line with the credit and the tags under the image, when a writer turns either on. The tags use the names of the site's categories.
- A link on each card to the image itself. A tap opens the image bigger in a viewer. When a writer turns that off, the card is not a link.
- A tag filter above the grid, when a writer turns it on and the shown images have two tags or more. A person adds a tag with a filter chip, and the grid shows the images that have every chosen tag. A clear button takes them all off, and a line says so when no image is left.

Not drawn, because the data model has no field for them, or Material 3 advises against them:

- A divider, an icon or a headline on a card.
- Video in an item.
- Buttons, icon buttons, selection controls and an overflow menu.
- Text or icons on the image. It isn't recommended to place text or icons on images, so the lines sit under the image.
- A sort.

## What it reads

| Field | Part | If missing |
| :--- | :--- | :--- |
| `image` | the `img` | the item has no image |
| `description` | the caption (inferred) | no caption |
| `name` | the item's name, not drawn as a headline (inferred) | no name |
| `url` | the address the item points to | none |

The `ItemList` itself has two fields the image grid reads. They are Morpheme's choice.

| `ItemList` field | Meaning | If missing |
| :--- | :--- | :--- |
| `name` | the name of the collection | no name |
| `url` | where to see all its items | none |

An item with a more specific type keeps its extra fields, and the `image-grid` view doesn't draw them. See [Collections](../../develop/collections.md#items). An item's alternative text is the `description` of its image's media record, and an image without one is decorative. See [Data](../../develop/data.md#references).

A writer can choose how many columns the grid has: 2, 3 or 4. Without a choice, the grid has 2 columns on a window narrower than 37.5rem, 3 columns from 37.5rem and 4 columns from 75rem. The `width` and `height` of the image's media record give each image's own aspect ratio, which reserves its space. See [Data](../../develop/data.md#references).

## States

Each card variant has these states: enabled, disabled, hovered, focused, pressed and dragged.

- Morpheme's choice: a card that is a link has the hovered and focused states, as a directly actionable card has them.
- Morpheme's choice: a card that is not a link stays in its enabled state. Non-actionable cards don't ripple and have no hover state.
- Morpheme's choice: the data model has no field that disables an item, and a published page doesn't reorder items, so the disabled and dragged states are not used.

The pointer states of a directly actionable card are a touch ripple when tapped, a hover state that is a visual cue that the element is interactive, and a ripple when clicked.

## Measurements

The Card has these measurements:

| Attribute | Card | Image grid |
| :--- | :--- | :--- |
| Shape | 12dp corner radius | The card's corners, with the image filling the card to its edge (inferred) |
| Left and right padding | 16dp | None around the image, which fills the card to its edge. The lines under it have the card's padding (inferred). |
| Padding between cards | 8dp max | The gap between cards is 0.5rem (inferred) |
| Label text alignment | Start-aligned | The lines under the image are start-aligned |

Material 3 sets no number of columns and no aspect ratio for a grid. On large screens, use multiple columns to display content, and on mobile stretch components to the full width of the screen. See [Guidelines](guidelines.md#adapting-to-the-screen).

## Tokens

Image grid has no tokens of its own, and no `--mo-image-grid-` tokens. The grid maps tokens of the Card's Filled set, the default kind. Every mapping below is inferred, because Material 3 has no image grid.

The names follow [Design tokens](../../foundations/design-tokens.md): `md.comp.filled-card.hover.state-layer.opacity` becomes `--mo-filled-card-hover-state-layer-opacity`. The values are those of the Filled card under **Light, Default**. The container shape's role comes from the token file [`docs/m3-tokens/md.comp.filled-card.json`](../../m3-tokens/md.comp.filled-card.json) and the 12dp from the Measurements table above. Only the Filled card's token set was read, so the Elevated and Outlined sets may differ.

| Token | Used for | Role (token file) | Value |
| :--- | :--- | :--- | :--- |
| `--mo-filled-card-container-shape` | the card's corners | `--mo-shape-corner-medium` | 12dp |
| `--mo-filled-card-hover-state-layer-color` | hovered card | `--mo-color-on-surface` | `#1D1B20` |
| `--mo-filled-card-hover-state-layer-opacity` | hovered card | `--mo-state-hover-state-layer-opacity` | `0.08` |
| `--mo-filled-card-focus-indicator-color` | focused card | `--mo-color-secondary` | `#625B71` |
| `--mo-filled-card-focus-indicator-thickness` | focused card | `--mo-state-focus-indicator-thickness` | `3dp` |
| `--mo-filled-card-focus-indicator-outline-offset` | focused card | `--mo-state-focus-indicator-outer-offset` | `2dp` |
| `--mo-filled-card-focus-state-layer-color` | focused card | `--mo-color-on-surface` | `#1D1B20` |
| `--mo-filled-card-focus-state-layer-opacity` | focused card | `--mo-state-focus-state-layer-opacity` | `0.1` |
| `--mo-filled-card-pressed-state-layer-color` | pressed card | `--mo-color-on-surface` | `#1D1B20` |
| `--mo-filled-card-pressed-state-layer-opacity` | pressed card | `--mo-state-pressed-state-layer-opacity` | `0.1` |

The token file names the focus indicator's last token `md.comp.filled-card.focus.indicator.outline.offset`; Material 3 labels it "Filled card focus indicator offset". The page uses the token file's name, as the [Card page](../card/filled.md) does.

## Deviations from Material 3

None. Material 3 has no Image grid, and the grid is built from Card parts as [Collections](../../develop/collections.md#views) says.

## Read more

- [Cards](https://m3.material.io/components/cards) in Material Design 3: the overview of the Card.
- [Card guidelines](https://m3.material.io/components/cards/guidelines) in Material Design 3: anatomy, collections and adaptive layouts.
- [Card specs](https://m3.material.io/components/cards/specs) in Material Design 3: measurements, states and tokens.
- [Card accessibility](https://m3.material.io/components/cards/accessibility) in Material Design 3: interaction and pointer states.
