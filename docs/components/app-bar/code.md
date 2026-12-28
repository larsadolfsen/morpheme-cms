# App bar

The markup, classes, and tokens of an app bar, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-app-bar` |
| Variant classes | Small app bar: `mo-app-bar--small`<br>Medium flexible app bar: `mo-app-bar--medium-flexible`<br>Large flexible app bar: `mo-app-bar--large-flexible` |
| Center alignment | Left: none<br>Center: `mo-app-bar--center-aligned`<br>Right: `mo-app-bar--trailing-aligned` |
| Parts | `mo-app-bar__leading`, `mo-app-bar__center`, `mo-app-bar__trailing`, `mo-app-bar__headline-group`, `mo-app-bar__headline`, `mo-app-bar__subtitle`, `mo-app-bar__progress` |
| Tokens | `--mo-comp-app-bar-*`, `--mo-comp-search-bar-*`, `--mo-comp-app-bar-small-*`, `--mo-comp-app-bar-medium-flexible-*`, `--mo-comp-app-bar-large-flexible-*` |

## Markup

The header is one `header` element, so it's the page's banner landmark, with one `mo-app-bar` for each app bar. Each app bar has its three areas in reading order, and an empty area is left out:

```html
<header>
  <div class="mo-app-bar mo-app-bar--small mo-app-bar--center-aligned">
    <div class="mo-app-bar__leading">
      <a class="mo-app-bar__headline" href="/">Harbor Café</a>
    </div>
    <div class="mo-app-bar__center">
      <nav aria-label="Main menu">
        <ul>
          <li><a href="/menu/" aria-current="page">Menu</a></li>
          <li><a href="/contact/">Contact</a></li>
        </ul>
      </nav>
    </div>
    <div class="mo-app-bar__trailing">
      <a class="mo-button mo-button--filled" href="/book/">Book a table</a>
    </div>
  </div>
</header>
```

The `header` element draws no box of its own, with `display: contents`, so a sticky bar stays at the top for the whole page and not only while the header is in view. Sticky bars stack, each under the one above, when each runs the [on scroll](../../develop/behaviors/on-scroll.md#stacking) behavior.

An app bar with a `containerColor` takes that color and its content color from [Color pairs](../../data/entries-and-item-types.md#color-pairs), and keeps them on scroll. In a React component, pass `containerColor` to the app bar. It sets `data-container-color` on the bar, and the app bar's styles take the colors from it.

In a React component, `AppBarTitle` draws the headline as a link, with a logo before it and a subtitle under it. Pass `href`, and the ones you have of `logo`, `headline`, and `subtitle`. The [Site title](../../develop/blocks/site-title/code.md#markup) block uses it, and its page has the markup.

While a task runs, such as publishing a save, an app bar holds a [linear progress indicator](../progress-indicator/linear.md) on its lower edge, and drops it when the task is done. The bar keeps the progress indicator's Material 3 colors: the active indicator is primary and the track is secondary container.

```html
<header>
  <div class="mo-app-bar mo-app-bar--small">
    <div class="mo-app-bar__leading">
      <span class="mo-app-bar__headline">Pricing</span>
    </div>
    <progress class="mo-progress-indicator mo-progress-indicator--linear mo-app-bar__progress" aria-label="Publishing your changes to the website"></progress>
  </div>
</header>
```

Each variant page has the full markup and the tokens a theme fills.

## Use the app bar in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the page's [header](data.md#which-header-a-page-shows), the app bars its `text` places, and their blocks
2. Render one `header` element, and in it an element with `mo-app-bar` and the variant class for each app bar
3. Render each area's blocks in `mo-app-bar__leading`, `mo-app-bar__center`, and `mo-app-bar__trailing`
4. Render a navigation rail or sidebar block from the header's `text` at the side of the page
5. Apply the header's and each app bar's [`breakpoints`](data.md#breakpoints) by window width

## On scroll

A bar takes its on-scroll color from the [on scroll](../../develop/behaviors/on-scroll.md) behavior, which sets `data-stuck` on the bar while the page is scrolled. In a React component, pass `trackScroll` to the app bar, and in a script call `trackOnScroll(bar)`. The tokens that set the color, line, and elevation are on each variant's page.

## Scroll behavior

In a React component, pass `scrollBehavior` (`Sticky`, `Static`, or `HideOnScroll`) to the app bar. It sets `data-scroll-behavior` on the bar, and the app bar's styles do the rest, so the same value works in a site's header and anywhere else a bar stands. A bar without it is placed by its screen. On a site, each app bar in the header has its own. See [Scroll behavior](overview.md#scroll-behavior) for what each value does.

## Use the app bar in a theme

A theme changes the app bar by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the variant, from the variant page's token list
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-app-bar-small-container-height: 72px;
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/app-bars/specs) of app bars in Material 3

## What's missing

None.

## Open questions

None.
