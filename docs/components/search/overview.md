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

## Where the block shows

The block is the same on the website and in the editor. Its place decides how it shows:

| Where | Shown as |
| :--- | :--- |
| The center of an [app bar](../app-bar/overview.md), which makes it a [search app bar](../app-bar/search.md) | The search bar |
| The left or right area of an app bar | A search icon button, because search is a secondary action there |
| The editor's top bar | The search bar, in a search app bar, or the icon button on a narrow window |

- **Search view:** each of them opens the same search view, full screen on a compact window and docked under the bar from medium up
- **Results:** on the website the view lists the matches of the site's search. In the editor it is the command palette, with the same keys as Ctrl+K
- **One block:** a theme or an app that styles the Search block styles it in both places
- **The editor's lists:** a list screen's search field is the same search bar. The tools that narrow or order the results, like filter and sort, are its trailing icons, at most two, and the tools that change how the screen looks stay beside it
- **On a compact window:** a list's search bar is first a search icon button, and pressing it opens the bar with a back button, as Material 3's search icon button does. The bar also has a clear icon once something is typed
- **Before anything is typed:** the docked view shows only the search bar, and the full-screen view an empty container. The site's search waits for a query before it lists matches, because Material 3 allows an empty container and lists suggestions, not the whole site
- **Docked from medium:** the bar stays where it was, with the results in a second container 2dp below it, and a scrim over the page. The container is 360 to 720dp wide and at most two thirds of the window high, with a thin scrollbar

## Add search to the header

1. Save a `SearchAction` row with `componentType: SearchBar`. See [Data](data.md)
2. Place its `@id` in an app bar's `leading`, `center`, or `trailing`, as `::block{#id}`. See [App bar](../app-bar/data.md)
3. Write the search bar's hint text in `name`, like `Search the menu`

In the editor, open the header, choose Add in an app bar's area, and choose Search. The editor writes the row and the line for you, and offers only the blocks that area may hold.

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

- The header's own editor, which adds the block. The editor's top bar shares the block's markup, and the command palette fills its search view

## Open questions

None.
