# Card specs

A card's specs list its anatomy, its states, its measurements, the schema.org fields it reads and the tokens a theme fills.

```css
:root {
  --mo-elevated-card-container-color: var(--mo-color-surface-container-low);
  --mo-elevated-card-container-shape: var(--mo-shape-corner-medium);
}
```

## Anatomy

Per the [Guidelines tab on m3.material.io](https://m3.material.io/components/cards/guidelines), the container is the only required element of a card. Every other element is optional. A common card has these elements:

| Element | Stored field | Notes |
| :--- | :--- | :--- |
| Container | | Holds all the elements. Its size comes from them, and it expresses the card's elevation. |
| Thumbnail or image | `image`, or `icon` | A thumbnail is an avatar or a logo. An image is a photo, an illustration or another graphic. |
| Headline | `name` | The subject of the card. |
| Subhead | `author`, `datePublished` | A smaller line, such as a byline or a date. |
| Supporting text | `description` | Body content, such as a summary. |

## Parts Morpheme draws

The Guidelines tab prints more parts than a card's stored data can hold. A card is allowed to draw a subset of them, because the tab lists them as optional.

Drawn from the stored data:

- The container.
- A thumbnail or an image, from `icon` or `image`.
- The headline, from `name`.
- The subhead, from `author` and `datePublished`.
- The supporting text, from `description`.

Not drawn:

- Buttons and other actions in the card. A card with a
- Dividers.
- Video.
- The overflow menu.
- Icon buttons and selection controls such as chips, sliders and checkboxes.

## Fields it reads

| Field | Item types | Shown as |
| :--- | :--- | :--- |
| `name` | all | The headline. |
| `description` | all | The supporting text. For a `Review`, the quote. |
| `image` | all | The image. |
| `icon` | all | A Material Symbols icon, when the item has no `image`. |
|
| `author` | `BlogPosting`, `Review` | The subhead. |
| `datePublished` | `BlogPosting` | The subhead, next to the author. |
| `offers` | `Product` | The price, in the `price-cards` view. |

## States

The Specs tab prints these states for each variant: enabled, disabled, hovered, focused, pressed and dragged.

- Morpheme: a card that has a
- Morpheme: a card without a
- Morpheme: dragging belongs to a card that a person can reorder. A site's published page doesn't reorder cards, so the dragged tokens are for the editor.

## Measurements

From the [Specs tab](https://m3.material.io/components/cards/specs):

| Attribute | Value |
| :--- | :--- |
| Shape | 12dp corner radius, `--mo-shape-corner-medium` |
| Left and right padding | 16dp |
| Padding between cards | 8dp at most |
| Label text alignment | Start-aligned |

## Tokens

The [Specs tab](https://m3.material.io/components/cards/specs) names each variant's tokens, such as `md.comp.elevated-card.container.color`. In Morpheme a token is `--mo-` followed by the Material 3 name without its `md.comp.` prefix, as [Design tokens](../../foundations/design-tokens.md) says. Each variant has its own set, so a card takes its tokens from its variant: `--mo-elevated-card-…`, `--mo-filled-card-…` and `--mo-outlined-card-…`. The variant pages list their values in the base theme.

The groups every variant has are `container` (color, elevation, shape, shadow color and surface tint layer), `icon` (color and size), and one group per state. `hover`, `focus`, `pressed` and `dragged` have a container elevation, a state layer color and a state layer opacity. `disabled` has no state layer: the elevated and filled cards have a container elevation, container opacity and container color, and the outlined card has a container elevation, an outline color and an outline opacity. `focus` also has the focus indicator's color, thickness and outline offset. The outlined card adds `outline`: its width and color, and an outline color for the `hover`, `focus`, `pressed` and `dragged` states.

## Deviations from Material 3

None.
