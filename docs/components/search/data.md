# Search

What the Search block stores, and what search reads

## Names and values

The Search block is a row of its own, a schema.org `SearchAction`, which an [app bar](../app-bar/data.md#app-bar) of the header places in one of its areas. The site also publishes it as the `WebSite`'s `potentialAction`, so search engines can offer the site's search too.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `SearchAction`. See [Rows](../../data/documents-and-ids.md#rows) |
| `@type` | Text | Yes | `SearchAction` |
| `@id` | ID | Yes | A short ID from the editor, like `s2q8`. It's also the `id` column |
| `componentType` | Text | Yes | `SearchBar` |
| `name` | Text | Yes | The search bar's hint text, like `Search the menu` |
| `target` | Path | Yes | The address of the results, with the search words in `{q}`, like `/search/?q={q}` |
| `query-input` | Text | Yes | `required name=q` |

The editor's top bar uses the same block, with `target` set to the command palette. It isn't a row, because it's the editor's, and it can't be changed.

See [SearchAction](https://schema.org/SearchAction) on schema.org and [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg).

## Example

The Search block, as JSON in the `data` column of its row:

```json
{
  "@type": "SearchAction",
  "@id": "s2q8",
  "componentType": "SearchBar",
  "name": "Search the menu",
  "target": "/search/?q={q}",
  "query-input": "required name=q"
}
```

## What search reads

- **Pages, posts, and other items with a page:** only published ones that are public, like recipes or products. The Search block asks the gateway's storage contract, with `list` and the visitor's words in `query`, and the gateway returns the results. The block never reaches the database itself, so a visitor never finds a draft or a private document
- **Entries with an address:** an entry in a list on a published, public page, when its `item` has a `url` of its own. An entry without a `url` has nowhere to send the visitor, so search leaves it out. An entry that [refers to a page](../../data/entries-and-item-types.md#references) is found as that page, so a result never shows twice
- **Fields:** each one's `name`, `description`, and `text`
- **Results:** each match shows its `name` and `description`, and links to its `url`
- **Highlight:** a result with words in `text` links to its `url` with a text fragment, like `#:~:text=pricing%20plans`, so the browser scrolls to the match and highlights it. Each result's `description` shows the matched words in `mark`
- **Order:** the best match comes first

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

- Whether D1 and Turso support SQLite's full-text search, FTS5, for the index on each service.

## Open questions

None.
