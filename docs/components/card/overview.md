# Card

A card shows content and actions about a single subject, and comes in three variants: elevated, filled and outlined.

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

## What it is

Per the [Overview tab on m3.material.io](https://m3.material.io/components/cards/overview), a card:

- Contains related elements.
- Can contain anything from images to headlines, supporting text, buttons and lists, and can contain other components.
- Has a flexible layout and size, based on its contents.

## Views

A card is not a block of its own. An [`ItemList`](../../develop/collections.md) block draws its items as cards in these views:

| `view` | Items | What is different |
| :--- | :--- | :--- |
| `cards` | `ListItem` | One card per item. |
| `testimonials` | `Review` | The card shows the quote, which is `description`, and its `author`. |
| `price-cards` | `Product` | The card shows the product and its `offers`. |
| `posts` | none stored; the site's latest published `BlogPosting`s | One card per post, newest first. |

Switching between these views never drops data. A view that doesn't show a field keeps it.

## Variants

The Overview tab on m3.material.io prints three variants. It prints no Expressive version of the card, so none comes first.

| Variant | Page | Container |
| :--- | :--- | :--- |
| Elevated card | [Elevated](elevated.md) | A drop shadow, which separates it from the background more than a filled card does and less than an outlined card does. |
| Filled card | [Filled](filled.md) | A filled container, with the subtlest separation of the three. |
| Outlined card | [Outlined](outlined.md) | A visible outline, with the most emphasis of the three. |

The variants offer the same legibility and function, so the variant is a matter of style alone ([Guidelines tab](https://m3.material.io/components/cards/guidelines)). The theme chooses the variant for every card on the site. A writer doesn't choose it, and the stored data has no field for it.

## Read next

- [Specs](specs.md): anatomy, states, measurements and the fields a card reads.
- [Guidelines](guidelines.md): when to use a card, and how to lay out a collection of them.
- [Accessibility](accessibility.md): what the base theme guarantees.
