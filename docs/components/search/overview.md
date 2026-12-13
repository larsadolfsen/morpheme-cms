# Search

Search finds pages, posts, apps' content, and list entries on a site from a Search block in the header, and opens the editor's command palette

- On the site: a Search block in the header, once the header has its own editor
- In the editor: the search bar opens the command palette, as Ctrl+K does, and a media provider, like a stock photo library, searches with it too
- It searches what's already stored, and stores no results

## Where Morpheme uses it

- **Site:** A Search block in the header shows a search bar. Selecting it opens the search view, where a visitor types and sees the published pages, posts, content types that apps add, and list entries with an address of their own that match. In a [search app bar](../app-bar/search.md), the search bar fills the header.
- **Editor:** A search bar above each editor screen opens the command palette, as Ctrl+K does. The search in a media provider, like a stock photo library, uses a search bar too.

## Add search to the header

1. In the editor, open the header
2. Open the insert menu and choose **Search**
3. Write the search bar's hint text, like `Search the menu`

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/search/overview), [Specs](https://m3.material.io/components/search/specs), [Guidelines](https://m3.material.io/components/search/guidelines), and [Accessibility](https://m3.material.io/components/search/accessibility) of search in Material 3

## What's missing

- The header's own editor, which the Search block needs.

## Open questions

- How are results ordered: by how well they match, or by date?
