# Search

What the Search block stores, and what search reads

## Names and values

The Search block is a schema.org `SearchAction` in the header's `potentialAction`, beside its buttons. Search engines read the same action, so they can offer the site's search too.

| Name | Value | Source |
| :--- | :--- | :--- |
| `@type` | `SearchAction` | schema.org, [SearchAction](https://schema.org/SearchAction) |
| `componentType` | `SearchBar` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `name` | The search bar's hint text, like `Search the menu` | schema.org, [Thing](https://schema.org/Thing) |
| `target` | The address of the results, with the search words in `{q}`, like `/search/?q={q}` | schema.org, [Action](https://schema.org/Action) |
| `query-input` | `required name=q` | schema.org, [SearchAction](https://schema.org/SearchAction) |

## Example

The header with a Search block and a button, as JSON in the `data` column of its row:

```json
{
  "@type": "WPHeader",
  "@id": "header",
  "componentType": "SmallAppBar",
  "potentialAction": [
    {
      "@type": "SearchAction",
      "componentType": "SearchBar",
      "name": "Search the menu",
      "target": "/search/?q={q}",
      "query-input": "required name=q"
    },
    {
      "name": "Book a table",
      "target": "/book/",
      "componentType": "FilledButton"
    }
  ]
}
```

## What search reads

- **Pages, posts, and other items with a page:** only published ones that are public, like recipes or products. The Search block asks the storage interface, with `list` and the visitor's words in `query`, and the interface returns the results. The block never reaches the database itself, so a visitor never finds a draft or a private document
- **Entries with an address:** an entry in a list on a published, public page, when its `item` has a `url` of its own. An entry without a `url` has nowhere to send the visitor, so search leaves it out. An entry that [refers to a page](../../foundations/data-model.md#references) is found as that page, so a result never shows twice
- **Fields:** each one's `name`, `description`, and `text`
- **Results:** each match shows its `name` and `description`, and links to its `url`
- **Order:** the best match comes first

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

- Whether D1 and Turso support SQLite's full-text search, FTS5, for the index on each service.

## Open questions

None.
