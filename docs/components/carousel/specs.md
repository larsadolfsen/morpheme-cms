# Carousel specs

The specs of the Carousel component are its anatomy, states, the fields it reads, its measurements and its tokens.

```block
"@type": ItemList
view: carousel
name: Features
url: /features/
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    image: /media/fast.webp
    url: /speed/
```

Every claim below names the tab of [m3.material.io](https://m3.material.io/components/carousel/specs) it comes from. A statement marked Morpheme is Morpheme's own, and a value marked inferred is mapped by Morpheme from what the tab prints.

## Anatomy

From the **Anatomy** section of the [Guidelines tab](https://m3.material.io/components/carousel/guidelines):

| Part | What the tab prints | Read from |
| :--- | :--- | :--- |
| Container | "The carousel container holds all carousel items." It is a rectangle that can be stretched to any size. | |
| Large carousel item | Large items have a max width that can be adjusted. They must stay big enough to be easy to understand and recognize. | `image` |
| Medium carousel item | Medium items adjust width dynamically to the carousel size and available space. | `image` |
| Small carousel item | Small items have a width range of 40–56dp. | `image` |
| Item text (optional) | "Carousel items are primarily visual. Item text is optional and should be brief." | `name`, `description` (inferred) |

The tab prints the item text as a title and label text. Morpheme: `name` is the title and `description` is the label text. The tab doesn't say which field is which, so this mapping is inferred.

## Parts Morpheme draws

The Guidelines tab prints that carousel items hold images or video, and that a carousel item in an uncontained layout can show text or other UI above or below it. Morpheme draws the parts its stored data has a field for.

Drawn from stored data:

- The container.
- Large, medium and small items, from the items of the `ItemList`.
- An item's `image`.
- An item's text, from `name` and `description`.
- A link, from `url`: the whole item is the link.

Not drawn, because the data model has no field for them:

- Video in an item.
- Buttons, icons or other UI in an item or beside the carousel.
- An arrow icon button.

The `ItemList`'s own fields are drawn too: its `name` is the carousel's accessible name, and its `url` is where to see all the items, drawn as a "Show all" link after the carousel. See [Accessibility](accessibility.md#reaching-every-item).

## What it reads

| Field | Part | If missing |
| :--- | :--- | :--- |
| `image` | the item's visual | the item has no visual |
| `name` | title | no title |
| `description` | label text | no label text |
| `url` | the item is a link | a plain item |

The `ItemList` itself has two fields the carousel reads. They are Morpheme's own statements, not the tab's.

| `ItemList` field | Drawn as | If missing |
| :--- | :--- | :--- |
| `name` | the carousel's accessible name (`aria-label`) | the carousel has no label |
| `url` | a "Show all" link after the carousel | no link |

An item with a more specific type keeps its extra fields, and the `carousel` view doesn't draw them. See [Collections](../../develop/collections.md#items). An item's aspect ratio comes from its image's media record, which has a `width` and a `height`. See [Data](../../develop/data.md#references).

## States

The Specs tab prints these states: enabled, hovered, focused, pressed and disabled. The token set has a group for each of the five.

- Morpheme: an item with a `url` is directly actionable, and has all of them except disabled. The data model has no field that disables an item, so the disabled tokens are for a theme that needs them.
- Morpheme: an item without a `url` stays in its enabled state, because it has no action.

The Accessibility tab, Interaction & style, prints the pointer states: "Tapping on a carousel item changes the shape slightly, and creates a touch ripple", the hover state "provides a visual cue that the carousel item is interactive", and a click creates a ripple.

## Measurements

The Specs tab, Carousel item dynamic widths, prints:

- All kinds of carousel items dynamically adapt to the width of the container.
- Large items have a customizable maximum width that's used to fit carousel items into the available space.
- Small carousel items have a minimum width of 40dp and a maximum width of 56dp.
- Items change size as they move through the carousel layout.

Each layout has its own table of measurements, on its page: [Multi-browse](multi-browse.md), [Uncontained](uncontained.md), [Uncontained multi-aspect ratio](uncontained-multi-aspect-ratio.md), [Hero](hero.md), [Center-aligned hero](center-aligned-hero.md) and [Full-screen](full-screen.md). The Specs tab prints an item corner radius of 28dp in every layout except full-screen, whose table prints none. The token file gives the same 28dp as `--mo-shape-corner-extra-large`, so the item's shape is mapped to that token (inferred).

## Tokens

Material 3's Carousel has one token set, `md.comp.carousel-item`, and the Specs tab lists it for the item. The `md.comp.carousel-item` names become `--mo-carousel-item-` names. See [Design tokens](../../foundations/design-tokens.md#names).

The Specs tab prints one color for the carousel: "Container: Surface". It prints the other token values only in a collapsed table whose rows the page text doesn't contain, so every other value comes from the token file [`docs/m3-tokens/md.comp.carousel-item.json`](../../m3-tokens/md.comp.carousel-item.json).

| Token | Group | Value in Material 3 | Source |
| :--- | :--- | :--- | :--- |
| `--mo-carousel-item-with-outline-outline-color` | Enabled, Outline | `--mo-color-outline` | token file |
| `--mo-carousel-item-with-outline-outline-width` | Enabled, Outline | `1dp` | token file |
| `--mo-carousel-item-container-color` | Enabled, Container | `--mo-color-surface` | Specs tab, Color, Container: Surface (mapped to this token: inferred) |
| `--mo-carousel-item-container-elevation` | Enabled, Container | `--mo-elevation-level0` | token file |
| `--mo-carousel-item-container-shadow-color` | Enabled, Container | `--mo-color-shadow` | token file |
| `--mo-carousel-item-container-surface-tint-layer-color` | Enabled, Container | `--mo-color-surface-tint` | token file |
| `--mo-carousel-item-container-shape` | Enabled, Container | `--mo-shape-corner-extra-large` | token file |
| `--mo-carousel-item-hover-container-elevation` | Hover, Container | `--mo-elevation-level1` | token file |
| `--mo-carousel-item-hover-state-layer-color` | Hover, State layer | `--mo-color-on-surface` | token file |
| `--mo-carousel-item-hover-state-layer-opacity` | Hover, State layer | `--mo-state-hover-state-layer-opacity` | token file |
| `--mo-carousel-item-with-outline-hover-outline-color` | Hover, Outline | `--mo-color-outline` | token file |
| `--mo-carousel-item-with-outline-focus-outline-color` | Focus, Outline | `--mo-color-on-surface` | token file |
| `--mo-carousel-item-focus-indicator-color` | Focus, Focus indicator | `--mo-color-secondary` | token file |
| `--mo-carousel-item-focus-indicator-thickness` | Focus, Focus indicator | `--mo-state-focus-indicator-thickness` | token file |
| `--mo-carousel-item-focus-indicator-outline-offset` | Focus, Focus indicator | `--mo-state-focus-indicator-outer-offset` | token file |
| `--mo-carousel-item-focus-container-elevation` | Focus, Container | `--mo-elevation-level0` | token file |
| `--mo-carousel-item-focus-state-layer-color` | Focus, State layer | `--mo-color-on-surface` | token file |
| `--mo-carousel-item-focus-state-layer-opacity` | Focus, State layer | `--mo-state-focus-state-layer-opacity` | token file |
| `--mo-carousel-item-with-outline-pressed-outline-color` | Pressed (ripple), Outline | `--mo-color-outline` | token file |
| `--mo-carousel-item-pressed-container-elevation` | Pressed (ripple), Container | `--mo-elevation-level0` | token file |
| `--mo-carousel-item-pressed-state-layer-color` | Pressed (ripple), State layer | `--mo-color-on-surface` | token file |
| `--mo-carousel-item-pressed-state-layer-opacity` | Pressed (ripple), State layer | `--mo-state-pressed-state-layer-opacity` | token file |
| `--mo-carousel-item-disabled-container-elevation` | Disabled, Container | `--mo-elevation-level0` | token file |
| `--mo-carousel-item-disabled-container-opacity` | Disabled, Container | `0.38` | token file |
| `--mo-carousel-item-disabled-container-color` | Disabled, Container | `--mo-color-surface` | token file |
| `--mo-carousel-item-with-outline-disabled-outline-color` | Disabled, Outline | `--mo-color-outline` | token file |
| `--mo-carousel-item-with-outline-disabled-outline-opacity` | Disabled, Outline | `0.12` | token file |

The `with-outline` tokens are for an item with an outline. The text of the tabs doesn't describe an outline for a carousel item, so these tokens are known only from the token file, and this page doesn't say when a theme uses them.

## Deviations from Material 3

None.
