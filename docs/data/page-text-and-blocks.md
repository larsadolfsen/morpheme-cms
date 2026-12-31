# Page text and blocks

A page is Markdown text, and each block has its own line in it

## Page text

A page's text is Markdown, in schema.org's `text`. Each block sits on a line of its own, as `::block{#b4m9}`, so you can see where it goes and still read the text as plain Markdown:

```json
{
  "@type": "WebPage",
  "@id": "p3k9w",
  "url": "/pricing/",
  "name": "Pricing",
  "text": "## Plans\n\nPick the plan that fits.\n\n::block{#b4m9}\n\nAll prices include VAT."
}
```

- **Text:** headings, paragraphs, lists, and simple tables are the page's own Markdown
- **Code:** a fenced code block shows an icon button in its corner, **Copy code**. It copies the code and shows "Code copied" in a [snackbar](../components/snackbar/overview.md)
- **Block:** `::block{#b4m9}` places the block whose `@id` is `b4m9`. This is Markdown's directive syntax, so a tool that doesn't know it shows it as a plain line. On GitHub, the page's file holds the whole block in that place. See [Page files](../gateway/storage-providers.md#page-files)
- **Template:** `::template{#u7r2}` places a copy of a [template](../develop/templates.md), a group of blocks saved to reuse. It uses the same directive syntax. The `@id` is the copy's, and the copy names the template

### Who owns a block

A block or a copy belongs to the page that places it:

- **Archived with the page:** when the page is archived, so are its blocks and copies
- **Archived when you remove it:** when a save leaves out a block's line, that block is archived too, so restoring an earlier version of the page brings it back
- **From another page:** a page never shares a block with another page. When a save, a restore, or an import places a block that belongs to another page, the page gets a copy with a new ID, and the original stays as it is. To change several pages at once, use a [template](../develop/templates.md)
- **No block with that ID:** the line stays in the text and shows as plain text, so a page can explain the syntax. To take it off the page, delete the line
- **A block the editor doesn't know:** for example, the block of an app that isn't installed. The page keeps the block as it is, and the editor shows a placeholder in its place. Visitors don't see it
- **On every page:** anything that shows on every page is a [global](globals.md), not a page's block

### Where else text works this way

- **Every type:** a post and an app's content type, like a recipe, keep their text in `text` too
- **Header, footer, and supporting pane:** each global keeps its content in `text`, with its blocks placed by `::block{#id}` lines, so the editor edits them like a page. A block belongs to the global that places it
- **App bars:** the header's blocks are [app bars](../components/app-bar/data.md#app-bar) and a navigation rail or sidebar block. Each app bar keeps its own blocks in `leading`, `center`, and `trailing`, written the same way. There's only one level: those blocks place no blocks of their own
- **Promotions:** a [promotion](globals.md#promotions) keeps the blocks inside it in `text`, also with one level, and takes only the blocks it lists

## Blocks

A block is an `ItemList`, a list of data. Cards, a carousel, a list, a table, and steps are all an `ItemList`. These are its fields:

| Field | Value |
| :--- | :--- |
| `itemListElement` | The items, in order |
| `blockType` | On an app's block: its name, like `events/agenda`. See [Name your block](../develop/blocks.md#name-your-block) |
| `componentType` | The Material 3 component and variant that shows the items |
| `columnSpan` | How many grid columns each item is wide |
| `breakpoints` | Changes from a breakpoint upward |
| `cardMedia` | How a card shows its entry's `image`: `Thumbnail`, a small avatar, or `Image`, the full image |
| `mediaPlacement` | Where a card's image or video sits: `Top`, `Leading`, before the text, or `Trailing`, after it |
| `listMedia` | How a list row shows its entry's `image`: `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail |
| `numberOfItemsShown` | How many entries a list or an expandable list shows before its **Show more** button |
| `supportingTextLines` | How many lines of supporting text a card or a list row shows, from `1` to `3`. The text is cut off at that line, and the data keeps all of it |
| `singleOpen` | `true` when an expandable list keeps only one row open at a time |
| `moreText` | The label of the text button that opens each card's `url` or detail view, like "Read more". Without it, the whole card is the link or opens the detail view |
| `url` | A path to a page with all the items |
| `itemListOrder` | `https://schema.org/ItemListOrderAscending` when the order is a sequence, like the steps of a process |
| `entryMode` | Which items the block reads: `static`, its own `itemListElement`, or `dynamic`, the `source`. Without it, `static` |
| `source` | Where the site reads the items from, like `/blog/`, when `entryMode` is `dynamic` |
| `numberOfItems` | How many items the site reads from the `source` |

A block stores no heading or intro. You write them in the page's own text, right above the block:

- **Accessible name:** the site names the list for screen readers after the heading above it, with `aria-labelledby`. The blog block follows the same rule
- **No heading:** a block with no heading right above it has no name, which a list doesn't need

More about these fields:

- [Components](#components) lists each `componentType`
- [Grids](../foundations/layout/grids-spacing/grids.md#column-span) describes `columnSpan`
- [Breakpoints](../foundations/layout/breakpoints/overview.md) describes `breakpoints`
- [Blocks](../develop/blocks.md#kinds-of-blocks) lists the five kinds of blocks, and which change into one another

### Components

`componentType` is the component's name for the variant, written like a schema.org type name.

| Component | `componentType` |
| :--- | :--- |
| [Card](../components/card/overview.md) | `ElevatedCard`, `FilledCard`, `OutlinedCard`, `PlainCard` |
| [Carousel](../components/carousel/overview.md) | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| [List](../components/list/overview.md) | `StandardList`, `SegmentedList` |
| [Button group](../components/button-group/overview.md), or one [button](../components/button/overview.md) or [icon button](../components/icon-button/overview.md) | `StandardButtonGroup`, `ConnectedButtonGroup`, or with one entry the entry's own, like `FilledButton` or `StandardIconButton` |
| [Expandable list](../components/expandable-list/overview.md) | `StandardExpandableList`, `SegmentedExpandableList` |
| [Data table](../components/table/overview.md) | `DataTable` |
| [Tabs](../components/tabs/overview.md) | `PrimaryTabs`, `SecondaryTabs` |
| [Navigation rail](../components/navigation-rail/collapsed.md#as-a-block) | `NavigationRail` |
| [Navigation sidebar](../components/navigation-rail/expanded.md#as-a-block) | `NavigationSidebar` |
| [Steps](../components/steps/overview.md) | `Steps` |

- **Insert menu:** the editor offers each component as its own choice
- **Switching:** changing `componentType` keeps every field of every entry. A field the new component doesn't show comes back when you switch back
- **Media:** the insert menu offers one [Media](../develop/blocks/media/overview.md) block for images, videos, and other files. How several files show is a layout of the block, like cards on the grid with `columnSpan`, or a carousel. See [Media in a card](../components/card/data.md#media-in-a-card)
- **Unnamed variant:** when a component has a variant without a name of its own, its value starts with `Outlined`, like `OutlinedCard`
- **Own component in code:** a variant can have its own component in the code, like the segmented list. It's still a variant, with one `componentType` value and one page
- **Images:** they're entries too. Cards that show only an image go in the layout grid with `columnSpan`. Changing `componentType` makes them a carousel

### Where each part shows

Each component shows the parts of an entry in its own places. A `-` means the component keeps the part but doesn't show it. It shows again when you change back.

| Component | Icon | Image or video | Avatar | `name` | `disambiguatingDescription` | `description` | Price | Unit | `url` | Buttons |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| List | Leading icon | Leading media | Leading avatar | Label text | Overline | Supporting text | Trailing text | - | Whole row | Trailing icon button, or a menu |
| Expandable list | Leading icon | Leading media | Leading avatar | Label text | Overline | The folded-out text | - | - | In the folded-out part | In the folded-out part |
| Card | Media | Media | Thumbnail, or full media | Headline | Subhead | Supporting text | Secondary line | With the price | Whole card | Action area, when the card has no `url` |
| Carousel | Media | The item | Thumbnail, or the full item | Brief text | Subhead | Supporting text | - | - | Whole item | Action area, when the item has no `url` |
| Data table | Media column | Media column | Circle in the media column | A column | A column | A column | A column | A column | On the `name` cell | Last column |

### Make a block dynamic

A dynamic block reads its content from the site instead of storing it. Any block that shows shared data can be dynamic. An entries block reads entries, like the three newest posts.

1. In the block's settings, choose Dynamic. This sets `entryMode` to `dynamic`
2. Choose where the content comes from. This sets `source`

The block keeps its `itemListElement`, but doesn't read it while it's dynamic. See [Make a block dynamic](../develop/blocks.md#make-a-block-dynamic).

A `FilledCard` block that shows the three newest posts, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7r2",
  "componentType": "FilledCard",
  "entryMode": "dynamic",
  "source": "/blog/",
  "numberOfItems": 3,
  "itemListOrder": "https://schema.org/ItemListOrderDescending"
}
```

- **An Entries block:** changes into any Entries component, and its items' parts show as they do on stored entries
- **One look:** an item the block reads has no `ListItem` of its own, so you set the look on the block, and it's the same for all of them
- **What to read:** `source` picks the content type, a rule of the `filter` on `keywords` picks a tag, and `numberOfItems` picks how many. See [Make a block dynamic](../develop/blocks.md#make-a-block-dynamic)
- **One active:** a block stores both, and `entryMode` says which one it reads. It reads `source`, `filter`, and `numberOfItems` only when `entryMode` is `dynamic`
- **Never silent:** before you choose Dynamic for a block with stored entries, the editor asks. The stored entries stay in the data, so choosing Static brings them back
- **Sources:** a content type, like the blog's posts or an app's recipes, or one of its [collections](pages-and-posts.md#collections-categories-and-tags). A block that shows one is dynamic

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
