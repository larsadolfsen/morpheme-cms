# Card specs

A card's specs list its anatomy, its states, its measurements, the schema.org fields it reads and the tokens a theme fills.

```css
:root {
  --mo-elevated-card-container-color: var(--mo-color-surface-container-low);
  --mo-elevated-card-container-shape: var(--mo-shape-corner-medium);
}
```

## Anatomy

The container is the only required element of a card. Every other element is optional. A common card has these elements:

| Element | Stored field | Notes |
| :--- | :--- | :--- |
| Container | | Holds all the elements. Its size comes from them, and it expresses the card's elevation. |
| Thumbnail or image | `image`, or `icon` | A thumbnail is an avatar or a logo. An image is a photo, an illustration or another graphic. |
| Button | `buttons` | An action in the card: a list of buttons on the item, as in a [button group](../button-group/overview.md). Morpheme: only on an item without a `url`. |
| Supporting text | `description` | Body content, such as a summary. |
| Subhead | `author`, `datePublished` | Smaller text elements, such as an article byline or a tagged location. Morpheme: the author is the byline, and the publish date is shown next to it. |
| Headline | `name` | The subject of the card. |

## Parts Morpheme draws

A card has more parts than its stored data can hold. A card is allowed to draw a subset of them, because they are optional.

Drawn from the stored data:

- The container.
- A thumbnail or an image, from `icon` or `image`.
- The headline, from `name`.
- The subhead, from `author` and `datePublished`.
- The supporting text, from `description`.
- The primary action area, which is one large touch target that triggers an expanded detail screen. Morpheme: a card with a `url` is that touch target, and it follows the link to the page.
- The action area: the item's `buttons`, only on a card without a `url` (`src/standard/cards/index.tsx:144-148`). A card with a `url` is one link and has no buttons.
- A divider between the text and the buttons: the item's `divider`, only on a card with buttons (`index.tsx:151-159`).
- A video as the card's media (`src/standard/cards/index.tsx:3`).

Not drawn:

- Actions other than the item's `buttons`.
- Linked text in the supporting text. The supporting text is plain text.
- The overflow menu.
- Icon buttons and selection controls such as chips, sliders and checkboxes.

## Fields it reads

These fields are Morpheme's mapping from stored data to the card's parts.

| Field | Item types | Shown as |
| :--- | :--- | :--- |
| `name` | all | The headline. |
| `description` | all | The supporting text. For a `Review`, the quote. |
| `image` | all | The image. |
| `icon` | all | A Material Symbols icon. Morpheme: it is shown when the item has no `image`. |
| `url` | all | The whole card links there. |
| `author` | `BlogPosting`, `Review` | The subhead. |
| `datePublished` | `BlogPosting` | The subhead, next to the author. |
| `offers` | `Product` | The price, in the `price-cards` view. |

## States

Each variant has these states: enabled, disabled, hovered, focused, pressed and dragged.

- Morpheme: a card that has a `url` is directly actionable. It has all the states.
- Morpheme: a card without a `url` is a container. It stays in its enabled state, because a non-actionable card has no hover state and no ripple.
- Morpheme: dragging belongs to a card that a person can reorder. A site's published page doesn't reorder cards, so the dragged tokens are for the editor.

## Measurements

| Attribute | Value |
| :--- | :--- |
| Shape | 12dp corner radius, `--mo-shape-corner-medium` |
| Left and right padding | 16dp |
| Padding between cards | 8dp at most |
| Label text alignment | Start-aligned |

## Tokens

Each variant has its own tokens, such as `md.comp.elevated-card.container.color`. In Morpheme a token is `--mo-` followed by the Material 3 name without its `md.comp.` prefix, as [Design tokens](../../foundations/design-tokens.md) says. A card takes its tokens from its variant: `--mo-elevated-card-…`, `--mo-filled-card-…` and `--mo-outlined-card-…`.

The variant pages list the values in the base theme. They come from the token files in `docs/m3-tokens`. The Specs tab prints the shape as a 12dp corner radius.

The groups below come from the token files. The Specs tab itself lists only Container, and Outline for the outlined card. The groups every variant has are `container` (color, elevation, shape, shadow color and surface tint layer), `icon` (color and size), and one group per state. `hover`, `focus`, `pressed` and `dragged` have a container elevation, a state layer color and a state layer opacity. `disabled` has no state layer: the elevated and filled cards have a container elevation, container opacity and container color, and the outlined card has a container elevation, an outline color and an outline opacity. `focus` also has the focus indicator's color, thickness and outline offset. The outlined card adds `outline`: its width and color, and an outline color for the `hover`, `focus`, `pressed` and `dragged` states.

## Deviations from Material 3

One deviation, on the key that follows a card's link. The owner approved it on 2026-12-11. A link stays a native link: Enter opens it, and Space scrolls.

- **What the tab prints:** the [Accessibility tab](https://m3.material.io/components/cards/accessibility), under **Keyboard navigation**, lists the keys **Space or Enter** with the action **Confirm action**.
- **What Morpheme does:** a card with a `url` is a native link. Enter follows it, and Space does not.
- **Why:** a native link keeps the browser's and the screen reader's own behavior, and Space on a link scrolls the page. Making Space follow the link would need script that replaces that behavior.


## Read more

- [Card specs](https://m3.material.io/components/cards/specs) in Material Design 3: anatomy, states, measurements and tokens.
- [Cards guidelines](https://m3.material.io/components/cards/guidelines) in Material Design 3: the elements and parts of a card.
- [Cards accessibility](https://m3.material.io/components/cards/accessibility) in Material Design 3: states of actionable and non-actionable cards, and keyboard navigation.
- [Design tokens](../../foundations/design-tokens.md): how a Material 3 token name becomes a `--mo-` token.
