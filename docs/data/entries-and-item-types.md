# Entries and item types

Most blocks are a list of entries, and each entry's `item` has a schema.org type

An `OutlinedCard` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "icon": "bolt",
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "disambiguatingDescription": "Built for speed",
        "description": "Pages are served from the edge.",
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "item": {
        "@type": "Product",
        "name": "Pro",
        "description": "Everything in Basic, plus a custom domain.",
        "image": {
          "@id": "m3q7z",
          "description": "The start page of the Pro plan"
        },
        "offers": {
          "price": 19,
          "priceCurrency": "EUR",
          "priceSpecification": {
            "unitText": "per month"
          }
        },
        "potentialAction": [
          {
            "@id": "a6w9",
            "name": "Buy Pro",
            "target": "/buy/pro/"
          }
        ]
      }
    }
  ]
}
```

## Entries

Every entry in a list is a `ListItem`, whatever component shows it. That's true for every block, including the blocks an app adds, so any block can change into another without losing data. An entry has two parts:

- **`ListItem`:** how the entry looks in the list
- **`item`:** what the content is

| Part | Field | Holds |
| :--- | :--- | :--- |
| `ListItem` | `position` | The entry's place in the list |
| `ListItem` | `icon` | A Material Symbols icon |
| `ListItem` | `containerColor` | The background's Material 3 color role, like `tertiary-container` |
| `ListItem` | `iconColor` | The icon's Material 3 color role, like `tertiary`, when the icon stands out |
| `ListItem` | `divider` | A line above the entry's buttons |
| `item` | `@type` | What the content is |
| `item` | `name` | The headline |
| `item` | `disambiguatingDescription` | The subhead, one short line |
| `item` | `description` | The supporting text, a short summary |
| `item` | `text` | The long text, in Markdown, that a card opens in its detail view |
| `item` | `url` | The page the entry opens |
| `item` | `image` | An image. A card shows it as a thumbnail or a full image, as the block's `cardMedia` says |
| `item` | `video` | A video |
| `item` | `offers` | The price, its currency, and its unit |
| `item` | `potentialAction` | The buttons, each with a `name`, a `target`, and a `componentType` for its kind, like `FilledButton` or `OutlinedButton` |

Every component reads these same fields. A field a component doesn't know is kept and published, but not shown.

More about these fields:

- [Item types](#item-types) lists the types an `item` can have
- [Price](prices-ratings-and-event-times.md#price) describes `offers`
- [Media](../develop/media.md) describes `image` and `video`
- [Color](#color) describes `containerColor` and `iconColor`

### Color

- **Container color:** `containerColor` is the entry's background, the CSS `background-color`. Its value is one of the container colors in [Color pairs](#color-pairs)
- **Where it shows:** only a filled card uses it. Elevated and outlined cards keep their Material 3 surface colors, and components without a container ignore it
- **Content color:** the color of the text and icons, the CSS `color`, isn't stored. It follows from the container color, the way the color roles pair them, so `tertiary-container` gets `on-tertiary-container`. That keeps text readable, and the base theme keeps WCAG 2.2 AA contrast
- **Icon color:** `iconColor` is the one exception. It gives an icon that should stand out its own color role

### Color pairs

A container color always comes with its content color. Material 3 guarantees that the pair is readable. Of the pair, only the container color's role name is stored, so `tertiary-container` is stored and `on-tertiary-container` follows from it.

A section's color takes the same values. No other value is allowed, and the site check refuses one.

| Container color | Content color | Quieter content color |
| :--- | :--- | :--- |
| `primary`, `secondary`, `tertiary`, `error` | `on-primary`, `on-secondary`, `on-tertiary`, `on-error` | None |
| `primary-container`, `secondary-container`, `tertiary-container`, `error-container` | `on-primary-container`, `on-secondary-container`, `on-tertiary-container`, `on-error-container` | None |
| `surface-dim`, `surface`, `surface-bright`, `surface-container-lowest`, `surface-container-low`, `surface-container`, `surface-container-high`, `surface-container-highest` | `on-surface` | `on-surface-variant` |
| `inverse-surface` | `inverse-on-surface` | `inverse-primary`, for actions |
| `primary-fixed`, `primary-fixed-dim` | `on-primary-fixed` | `on-primary-fixed-variant` |
| `secondary-fixed`, `secondary-fixed-dim` | `on-secondary-fixed` | `on-secondary-fixed-variant` |
| `tertiary-fixed`, `tertiary-fixed-dim` | `on-tertiary-fixed` | `on-tertiary-fixed-variant` |

- **Readable:** each pair is at least 4.5:1 in light and dark, at every contrast level
- **Roles only:** a color is never mixed or tinted from two roles. A card on a colored section is its own pair, or a surface pair
- **Cards in a colored section:** when a section has a color other than a surface, the cards inside it keep the page's surface pair, so their text stays readable
- **A filled card with its own color:** keeps that pair in any section, and its buttons, icons, and links read on it
- **Same color as the section:** such a card has no visible edge, so give it another color

### References

An entry about a page or post points to it instead of copying it. Its `item` holds only the page's `@id`:

```json
{ "@type": "ListItem", "@id": "e7k2", "item": { "@id": "p8x2k" }, "containerColor": "tertiary-container" }
```

- **Always current:** the site reads the `name`, `description`, featured `image`, and `url` from the page's own row, so the entry always shows the page as it is now
- **Own look:** the `ListItem` keeps its own look, like `containerColor` and `icon`
- **Not about a page:** an entry like "Free delivery" keeps its own `name` and `description`
- **A page that's gone:** a page can't be archived while an entry links to it, so this happens only when something was left behind. The site leaves the entry out, and the site check reports it

## Item types

`item` can be any schema.org type. Use the most specific type that fits the content:

| Type | Use it when the content is | Fields it adds |
| :--- | :--- | :--- |
| `Thing` | Anything without a more specific type | |
| `Product` | Something for sale | `offers` |
| `Service` | Work someone does for a price | `offers` |
| `Event` | Something that happens at a time | `startDate`, `endDate`, `location`, `offers` |
| `BlogPosting` | A post | `datePublished`, `author` |
| `Review` | A quote from a customer | `author`, `reviewRating` |
| `Question` | A question, with its answer in `description` | |
| `HowToStep` | A step in a process | |
| `ImageObject` | An image | `contentUrl`, `caption` |
| `VideoObject` | A video | `contentUrl`, `caption` |

A type that comes later, like `Course`, needs no change to the list or the components.

The type says what the content is, not how it looks. A list of questions stays a list of `Question` items when you show it as cards.

### What a display shows

The type also decides what a display shows by default. A display is any component that shows entries, like a card, a list row, or a table. Each shows an entry of a type the same way, so a block that changes its `componentType` keeps showing the same fields:

| Type | Shown by default |
| :--- | :--- |
| `Thing` | The headline, the subhead, the supporting text, the image, the link, and the buttons: the base every type builds on |
| `Product`, `Service` | The base, and the price from `offers`, with its currency and unit |
| `Event` | The base, and the time from `startDate` and `location`, as [Event times](prices-ratings-and-event-times.md#event-times) shows |
| `BlogPosting` | The base, and `datePublished` and the `author`'s name |
| `Review` | The base, and the `author`'s name and the [rating](prices-ratings-and-event-times.md#rating) |
| `Recipe` | The base, and the `totalTime` and the `recipeYield` |
| `Person` | The base, and the `jobTitle` |
| `JobPosting` | The base, and the `jobLocation`'s name, the `employmentType` and the `datePosted` |
| `LocalBusiness` | The base, and the `address` and the `telephone` |
| `Article`, `NewsArticle` | The same as `BlogPosting`: `datePublished` and the `author`'s name |

- **Secondary line:** a card or a list row shows the fields a type adds in its secondary line, after the subhead. A table shows each one as a column
- **Not all of it:** a display needn't show every field of an entry. It shows the base and what its type adds, and the rest stays stored
- **Mixed list:** each entry shows what its own type adds, so a list can hold a `Product` and an `Event`

### Change the type

You can change an item's `@type` in its settings in the editor. The MCP can do the same: `save_content` saves the block with the new `@type`, as a draft. See [Build with AI](../get-started/build-with-ai.md).

- **Fields stay:** every stored field stays, so changing a `Thing` to a `Product` and back loses nothing
- **New fields appear:** the fields the new type adds, like the price of a `Product`, show up in the entry's settings for you to fill in, and the display shows them
- **Fields the type lacks:** a field the new type doesn't take, like `offers` on an `Event` without a price, stays stored and isn't shown or published. See [Published data](schema-org-differences.md#published-data)

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
