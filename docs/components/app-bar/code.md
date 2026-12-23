# App bar

The markup, classes, and tokens of an app bar, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-app-bar` |
| Variant classes | Search app bar: `mo-app-bar--search`<br>Small app bar: `mo-app-bar--small`<br>Medium flexible app bar: `mo-app-bar--medium-flexible`<br>Large flexible app bar: `mo-app-bar--large-flexible` |
| Tokens | `--mo-comp-app-bar-*`, `--mo-comp-search-bar-*`, `--mo-comp-app-bar-small-*`, `--mo-comp-app-bar-medium-flexible-*`, `--mo-comp-app-bar-large-flexible-*` |

## Markup

The header is a `header` element, so it's the page's banner landmark. The main menu inside it is a `nav` element:

```html
<header class="mo-app-bar mo-app-bar--small">
  <a class="mo-app-bar__headline" href="/">Harbor Café</a>
  <nav aria-label="Main menu">
    <ul>
      <li><a href="/menu/" aria-current="page">Menu</a></li>
      <li><a href="/contact/">Contact</a></li>
    </ul>
  </nav>
  <div class="mo-app-bar__trailing">
    <a class="mo-button mo-button--filled" href="/book/">Book a table</a>
  </div>
</header>
```

While a task runs, such as publishing a save, an app bar holds a [linear progress indicator](../progress-indicator/linear.md) on its lower edge, and drops it when the task is done. The bar keeps the progress indicator's Material 3 colors: the active indicator is primary and the track is secondary container.

```html
<header class="mo-app-bar mo-app-bar--small">
  <a class="mo-app-bar__headline" href="/">Harbor Café</a>
  <progress class="mo-progress-indicator mo-progress-indicator--linear mo-app-bar__progress" aria-label="Publishing your changes to the website"></progress>
</header>
```

Each variant page has the full markup and the tokens a theme fills.

## Use the app bar in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Read the `header` global, the main menu, and the site's `name`. See [Data](data.md)
2. Render a `header` element with `mo-app-bar` and the variant class for its `componentType`
3. Put the leading button first: the menu button, or a back arrow named "Back" on a page that has a previous page when the header's `backArrow` is `true`. Then put the headline in `mo-app-bar__headline`, a link to the home page
4. Render the main menu in a `nav` named "Main menu", with `aria-current="page"` on the open page's link
5. Render the Search and Buttons blocks in `text` in `mo-app-bar__trailing`, at most two actions, a Tabs block in a row under the bar, and a navigation rail or sidebar block at the side
6. On a narrow screen, show a menu button that opens the menu in a modal navigation rail

## On scroll

A bar takes its on-scroll color from the [on scroll](../../develop/behaviors/on-scroll.md) behavior, which sets `data-stuck` on the bar while the page is scrolled. In a React component, pass `trackScroll` to the app bar, and in a script call `trackOnScroll(bar)`. The tokens that set the color, line, and elevation are on each variant's page.

## Scroll behavior

In a React component, pass `scrollBehavior` (`Sticky`, `Static`, or `HideOnScroll`) to the app bar. It sets `data-scroll-behavior` on the bar, and the app bar's styles do the rest, so the same value works in a site's header and anywhere else a bar stands. A bar without it is placed by its screen. See [Scroll behavior](overview.md#scroll-behavior) for what each value does.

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
