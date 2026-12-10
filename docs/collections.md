# Collections

Every list of items on a page, from cards to a table, is one `ItemList` block whose `view` decides how it looks.

```block
"@type": ItemList
view: cards
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    image: /media/fast.webp
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
    icon: shield
```

## Items

All items share one shape, so switching the view never drops data:

| Field | Value |
| :--- | :--- |
| `name` | The item's title. |
| `description` | Its text. |
| `image` | A path to an image. |
| `url` | Where the item links. |
| `icon` | A Material Symbols name. |

An item can also carry its type's fields, such as `offers` for a price or `startDate` for an event. A view that doesn't show a field keeps it, and the field returns when you switch back.

## Views

The editor's insert menu offers each view as its own choice. Each view is a Material 3 component, or a component built from Material 3 parts.

| `view` | Shows the items as | Component |
| :--- | :--- | :--- |
| `cards` | cards | [Card](https://m3.material.io/components/cards) |
| `list` | a list | [List](https://m3.material.io/components/lists) |
| `table` | a table with one row per item | Table |
| `carousel` | a carousel | [Carousel](https://m3.material.io/components/carousel) |
| `image-grid` | a grid of images | Image grid |
| `testimonials` | quotes: `description` is the quote and `name` the person | Card |
| `price-cards` | cards with `offers` | Card |
| `steps` | numbered steps | Steps |
| `expand` | items that open to show their `description` | Expandable list |
| `posts` | the site's latest published articles | Card |
| `buttons` | buttons | [Button group](https://m3.material.io/components/button-groups) |

Table, Image grid, Steps and Expandable list aren't Material 3 components. Each is built from Material 3 parts.

## Posts

A `posts` list has no stored items. It shows the site's published `Article`s, newest first. `numberOfItems` limits how many.

```block
"@type": ItemList
view: posts
numberOfItems: 3
```
