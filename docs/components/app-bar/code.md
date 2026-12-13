# App bar

The markup, classes, and tokens of an app bar

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-app-bar` |
| Variant classes | Search app bar: `mo-is-search`<br>Small app bar: `mo-is-small`<br>Medium flexible app bar: `mo-is-medium-flexible`<br>Large flexible app bar: `mo-is-large-flexible` |
| Tokens | `--mo-comp-app-bar-*`, `--mo-comp-search-bar-*`, `--mo-comp-app-bar-small-*`, `--mo-comp-app-bar-medium-flexible-*`, `--mo-comp-app-bar-large-flexible-*` |

## Markup

The header is a `header` element, so it's the page's banner landmark. The main menu inside it is a `nav` element:

```html
<header class="mo-app-bar mo-is-small">
  <a class="mo-app-bar__headline" href="/">Harbor Café</a>
  <nav aria-label="Main menu">
    <ul>
      <li><a href="/menu/" aria-current="page">Menu</a></li>
      <li><a href="/contact/">Contact</a></li>
    </ul>
  </nav>
  <div class="mo-app-bar__trailing">
    <a class="mo-button mo-is-filled" href="/book/">Book a table</a>
  </div>
</header>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/app-bars/specs) of app bars in Material 3

## What's missing

None.

## Open questions

None.
