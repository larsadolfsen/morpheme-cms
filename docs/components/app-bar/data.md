# App bar

What a header and its app bars store and read: their names, values, and fields

A header and its app bars are stored separately. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

## Header

The header is a [global](../../develop/content-types.md#globals), and a site can have several.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WPHeader`. See [Rows](../../develop/data-model.md#rows) |
| `@type` | Text | Yes | `WPHeader` |
| `@id` | ID | Yes | A short ID from the editor, like `h4m7`. It's also the `id` column |
| `name` | Text | Yes | The header's name in the list of headers, like `Main header` |
| `text` | Text | No | The app bars, from top to bottom, each on a line of its own as `::block{#a2k9}`, like [a page's text](../../develop/data-model.md#page-text). A [navigation rail or sidebar](../navigation-rail/data.md) block can go here too, and shows at the side |
| `readingProgress` | Boolean | No | `true` shows a thin bar at the header's lower edge that fills as the page scrolls. Without it, `false`. See [Scroll effects](../../styles/motion.md#scroll-effects) |
| `source` | Reference | No | The [menu](../navigation-rail/data.md) the menu button opens, like `{ "@id": "k7d2" }`. Without it, there's no menu button |
| `nesting` | Text | No | How that menu shows sub-pages: `DrillDown`, `FoldOut`, or `Panel`. Without it, `DrillDown`. See [Nesting and tabs](../navigation-rail/overview.md#nesting-and-tabs) |
| `tabs` | Text | No | `Rail`: that menu's top-level items show as tabs at the top of the rail. Without it, there are no tabs |
| `openFrom` | Text | No | `Leading` or `Trailing`: the side the modal rail opens from on a compact window, and the menu button sits on. Without it, `Leading` |
| `breakpoints` | Object | No | The changes from a breakpoint upward. A change can set `text`, `readingProgress`, `nesting`, `tabs`, and `openFrom`. See [Breakpoints](#breakpoints) |

## App bar

An app bar is a block, placed by a header's `text`.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WebPageElement`. See [Rows](../../develop/data-model.md#rows) |
| `@type` | Text | Yes | `WebPageElement` |
| `@id` | ID | Yes | A short ID from the editor, like `a2k9`. It's also the `id` column |
| `componentType` | Text | Yes | `SmallAppBar`, `MediumFlexibleAppBar`, or `LargeFlexibleAppBar` |
| `leading` | Text | No | The blocks of the left area, each on a line as `::block{#t1w4}` |
| `center` | Text | No | The blocks of the center area, and any plain text, as Markdown |
| `trailing` | Text | No | The blocks of the right area |
| `centerAlignment` | Text | No | `Leading`, `Center`, or `Trailing`: where the center's blocks sit. Without it, `Leading` |
| `scrollBehavior` | Text | No | `Sticky`, `Static`, or `HideOnScroll`. Without it, `Sticky`. See [Scroll behavior](overview.md#scroll-behavior) |
| `containerColor` | Text | No | A container color from [Color pairs](../../develop/data-model.md#color-pairs), like `primary-container`. Without it, the app bar's surface color. See [Color](overview.md#color) |
| `breakpoints` | Object | No | The changes from a breakpoint upward. A change can set `componentType`, `leading`, `center`, `trailing`, `centerAlignment`, `scrollBehavior`, and `containerColor`. See [Breakpoints](#breakpoints) |

- **Which blocks:** each area takes only some blocks. See [Blocks](overview.md#blocks)
- **One level:** an app bar places blocks, and those blocks place none
- **Owner:** a block belongs to the app bar that places it, and an app bar to its header. They are saved, published, and archived with the header

See [WPHeader](https://schema.org/WPHeader), [WebPageElement](https://schema.org/WebPageElement), and [Deviations from schema.org](../../develop/data-model.md#deviations-from-schemaorg).

## Which header a page shows

A page points to a header by `@id` and never copies it:

| Field | On | Value |
| :--- | :--- | :--- |
| `header` | The [site](../../develop/content-types.md#the-site-and-the-business), a `WebSite` | The default header, like `{ "@id": "h4m7" }` |
| `header` | A page, post, or item with a page | The header this page shows instead |
| `header` | A [layout](../../develop/content-types.md#layouts) | The header its pages show instead |

The site takes the first of these: the page's `header`, its layout's `header`, or the default. Morpheme's choice: schema.org has no field for it.

- **Archive:** you can't archive the default header, so pick another one first. A page whose header is archived shows the default until the header is restored

## Breakpoints

Compact is the base, and `breakpoints` holds only the changes, under `medium`, `expanded`, `large`, or `extraLarge`. A header and its app bars are part of the page frame, so their breakpoints are the window's five widths. That's unlike other blocks, whose breakpoints count the columns they cover. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane).

A change to a text replaces that whole text from the breakpoint up. So to hide a block, leave its line out, and to show a block on larger windows only, add its line there. To hide a whole app bar, leave its line out of the header's `text`. A block stays saved as long as any breakpoint places it, and publishing and archiving the header take every block that any breakpoint places.

This app bar shows its two buttons from medium up, and only the first on compact:

```json
{
  "@type": "WebPageElement",
  "@id": "a2k9",
  "componentType": "SmallAppBar",
  "leading": "::block{#t1w4}",
  "trailing": "::block{#b2k5}",
  "breakpoints": {
    "medium": {
      "trailing": "::block{#b2k5}\n\n::block{#b3n8}"
    }
  }
}
```

## Example

A header with a notice that scrolls away, above an app bar that stays. The header:

```json
{
  "@type": "WPHeader",
  "@id": "h4m7",
  "name": "Main header",
  "text": "::block{#a5t3}\n\n::block{#a2k9}",
  "source": { "@id": "k7d2" }
}
```

The notice:

```json
{
  "@type": "WebPageElement",
  "@id": "a5t3",
  "componentType": "SmallAppBar",
  "center": "We're closed on Monday.",
  "centerAlignment": "Center",
  "scrollBehavior": "Static",
  "containerColor": "tertiary-container"
}
```

The app bar under it:

```json
{
  "@type": "WebPageElement",
  "@id": "a2k9",
  "componentType": "SmallAppBar",
  "leading": "::block{#t1w4}",
  "center": "::block{#m6c2}",
  "trailing": "::block{#s2q8}\n\n::block{#b2k5}"
}
```

## Fields

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `WPHeader` | The header's name in the editor, not on the site. The [Site title](../../develop/blocks/site-title/overview.md) block shows the site's name |
| `text` | `WPHeader` | The app bars, from top to bottom |
| `componentType` | App bar | The app bar variant |
| `leading`, `center`, `trailing` | App bar | The blocks of the left, center, and right areas |
| `header` | `WebSite`, page, or layout | The header the page shows |

- **Same format as a page:** a writer edits a header in the editor like a page's text, and a button is a block
- **Made by the site:** the menu button. It isn't a block, and it opens the menu `source` names
- **A phone button:** a Buttons block with one icon button whose `url` is a `tel:` address. See [Icon button](../icon-button/data.md)

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../develop/content-types.md#globals), for the globals

## What's missing

- A setting that makes the menu button a back arrow, which returns to the previous screen, for web apps.
- `readingProgress` is set on the header. Blogs, news, and long articles use it most, so it may belong to the post and article layouts instead.

## Open questions

None.
