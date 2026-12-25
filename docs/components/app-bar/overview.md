# App bar

A header is one or more app bars, each with a left, center, and right area that you add blocks to

- Build a header from as many app bars as you want
- Each app bar has three areas: left, center, and right
- Each app bar has its own size, scroll behavior, and background color
- Sizes: small, medium flexible, and large flexible. A search app bar is a small app bar with Search in the center
- Make several headers, with one default and a choice for each page

## Header, app bar, and blocks

A header is a layout that you write like a page: its text places its app bars, and each app bar places its blocks.

| Part | What it is | Stored as |
| :--- | :--- | :--- |
| Header | The top of a page, with its app bars from top to bottom | A `WPHeader` row |
| App bar | One row of the header, with three areas | A `WebPageElement` block |
| Block | What you put in an area, like a site title or buttons | A row of its own |

In the CMS you see the header as **Header**. Each of its rows is Material 3's app bar, so the tokens start with `--mo-comp-app-bar-` and the class is `mo-app-bar`.

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Small app bar](small.md) | `SmallAppBar` |
| [Medium flexible app bar](medium-flexible.md) | `MediumFlexibleAppBar` |
| [Large flexible app bar](large-flexible.md) | `LargeFlexibleAppBar` |
| [Search app bar](search.md) | `SmallAppBar`, with a Search block in the center |

Each app bar in a header picks its own variant. You can start a header from a ready-made one for each variant and change what you like.

- **Small:** one app bar with the Site title block and the main menu as a Tabs block
- **Medium and large flexible:** the Site title block, and the Tabs block in a second small app bar
- **Search:** the Site title block with its logo only, a Search block in the center, and the Tabs block in a second small app bar

## When to use an app bar

1. Use an app bar for the header that every page starts with
2. Add a second app bar for another row, like a notice above the menu or a row of page links below it
3. Use a [toolbar](../toolbar/overview.md) for the actions of what is on screen, like an image
4. Use a [navigation rail](../navigation-rail/overview.md) for the main menu, which sits beside the content or opens over it from its own menu button

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `containerColor` | A surface as wide as the window |
| Left area | `leading` | Blocks at the start of the bar |
| Center area | `center` | Blocks in the space the sides leave |
| Right area | `trailing` | Blocks at the end of the bar |

- **Names:** the data uses Material 3's `leading` and `trailing`, so in a right-to-left language the left area is on the right. The editor calls them **Left**, **Center**, and **Right**
- **In every theme:** a theme changes how the areas look, and keeps all three
- **Center fills:** the center takes the space the sides don't use, so an app bar with only a center spans the whole bar
- **Alignment:** `centerAlignment` puts the center's blocks to the left, in the center, or to the right. Centered means the middle of the page, not of the space between the sides. When a side is too wide for that, the center moves over instead of covering it

## Menus

The header has no menu button of its own. To show a menu, place one of these:

- **Tabs:** a [Tabs block](../../develop/blocks/tabs/overview.md) in an app bar, on any window size
- **Sidebar:** a [navigation sidebar](../navigation-rail/expanded.md#as-a-block) block, which has a menu button of its own. Place it in an app bar's left area to open it from the left, in its right area to slide it in from the right, or in the header's `text`

## Blocks

Each block names the areas it may go in:

| Block | Left | Center | Right |
| :--- | :--- | :--- | :--- |
| [Site title](../../develop/blocks/site-title/overview.md) | Yes | Yes | No |
| [Search](../search/overview.md) | As an icon button | As a search bar | As an icon button |
| [Buttons](../../develop/blocks/buttons/overview.md), with text or icons | Yes | No | Yes |
| [Tabs](../../develop/blocks/tabs/overview.md) | No | Yes | No |
| Plain text, like a notice | No | Yes | No |
| [Navigation sidebar](../navigation-rail/expanded.md#as-a-block) | Yes | No | Yes |

- **Tabs in the header:** they're ordinary links that open pages, and they never open or change a navigation rail or sidebar
- **App blocks:** a block from an app may go in an app bar when it [names the header](../../develop/blocks.md#where-a-block-may-go), in the areas it names
- **Side blocks:** a [navigation rail or sidebar](../navigation-rail/data.md) block in the header's text shows at the side of the page. A sidebar block can also go in an app bar's left or right area, which sets the side it sits on. A rail block can't
- **No limit:** an area takes any number of blocks, so the design is yours
- **Any breakpoint:** you can hide any block, or a whole app bar, from any [breakpoint](data.md#breakpoints) up

## Several headers

- **One default:** every page shows the site's default header, unless the page or its layout picks another. See [Which header a page shows](data.md#which-header-a-page-shows)
- **Reused, not copied:** a page points to its header, so a change to a header shows on every page that uses it
- **One page only:** to change a header for one page, copy the header, change the copy, and pick it on that page

## Color

An app bar takes the page's surface color, and takes the on-scroll container color once the page scrolls under it. `containerColor` gives a bar a background of its own, like a bar in the primary container color above the menu:

- **Color pairs:** the value is a container color from [Color pairs](../../develop/data-model.md#color-pairs), the same as a filled card's, and the text and icons take the matching content color
- **Keeps its color:** a bar with a `containerColor` doesn't change color on scroll
- **Brand colors:** there's no free color value. A brand color reaches the header through the site's color scheme

## Scroll behavior

Each app bar has its own `scrollBehavior`, so a notice can scroll away while the menu bar under it stays at the top:

- **Sticky:** the default. A sticky bar, also called a pinned bar, stays at the top of the window while the page scrolls. Several sticky bars stack, each under the one above
- **Hide on scroll:** `HideOnScroll` hides the bar when the visitor scrolls down and shows it again when they scroll up, which gives the content more room. In a browser that can't tell the scroll direction from CSS, the bar stays in place
- **Static:** `Static` lets the bar scroll away with the page
- **Per breakpoint:** `breakpoints` can set another behavior from a larger window up, like a sticky bar on compact and a static one from expanded
- **Flexible app bars:** a medium or large flexible app bar shrinks to the height of a small app bar as the page scrolls down, with its center between the sides, and stays small until the page is nearly back at the top, where it grows again
- **On-scroll color:** a bar is flat at the top of the page and takes the on-scroll color once the page scrolls under it, so a static bar stays flat. The [on scroll](../../develop/behaviors/on-scroll.md) behavior sets it, the same in a site's header and in the editor
- **Motion:** with `prefers-reduced-motion`, a bar changes at once and doesn't animate

## Where it's used

- **Site:** app bars make up the header on every page. A [navigation sidebar](../navigation-rail/expanded.md#as-a-block) block in the header shows at the side of the page.
- **Editor:** an app bar holds each screen's title and actions

## Example

A header with one app bar, as two rows. First the header's `data`:

```json
{
  "@type": "WPHeader",
  "@id": "h4m7",
  "name": "Main header",
  "text": "::block{#a2k9}"
}
```

Then the app bar's, with a site title on the left, search in the center, and a button on the right:

```json
{
  "@type": "WebPageElement",
  "@id": "a2k9",
  "componentType": "SmallAppBar",
  "leading": "::block{#t1w4}",
  "center": "::block{#s2q8}",
  "trailing": "::block{#b2k5}",
  "centerAlignment": "Center"
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Navigation rail](../navigation-rail/overview.md), for the main menu's data
- [Content types](../../develop/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/app-bars/overview), [Specs](https://m3.material.io/components/app-bars/specs), [Guidelines](https://m3.material.io/components/app-bars/guidelines), and [Accessibility](https://m3.material.io/components/app-bars/accessibility) of app bars in Material 3

## What's missing

None.

## Open questions

None.
