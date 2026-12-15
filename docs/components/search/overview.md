# Search

Search finds pages, posts, other items, and list entries on a site from a Search block in the header, and opens the editor's command palette

- Use a Search block in the header to let visitors find what the site holds
- Search reads what is already stored, and stores no results
- In the editor, the search bar opens the command palette, as Ctrl+K does
- A media provider, like a stock photo library, searches with a search bar too

## When to use a search

1. Use search when the site has more pages than a menu can show
2. Use a [menu](../menu/overview.md) to open a short list of pages
3. Use a [text field](../text-field/overview.md) to ask for a value, not to find content
4. Use a [search app bar](../app-bar/search.md) when the search bar should fill the header

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Search bar | `componentType` | A rounded field with a search icon |
| Hint text | `name` | The text inside the bar, and its name |
| Search view | `target` | The results: each match with its name and description |

## Add search to the header

1. Save a `SearchAction` row with `componentType: SearchBar`. See [Data](data.md)
2. Place its `@id` in the header's `text`, as `::block{#id}`. See [App bar](../app-bar/data.md)
3. Write the search bar's hint text in `name`, like `Search the menu`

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

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [App bar](../app-bar/overview.md), for the header that holds the Search block
- [Overview](https://m3.material.io/components/search/overview), [Specs](https://m3.material.io/components/search/specs), [Guidelines](https://m3.material.io/components/search/guidelines), and [Accessibility](https://m3.material.io/components/search/accessibility) of searchs in Material 3

## What's missing

- The header's own editor, which the Search block needs

## Open questions

None.
