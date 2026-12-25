# Navigation rail

The markup, classes, and tokens of a navigation rail, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-nav-rail` |
| Variant classes | Collapsed navigation rail: `mo-nav-rail--collapsed`<br>Expanded navigation rail: `mo-nav-rail--expanded`<br>Modal, over the page: `mo-nav-rail--modal`<br>Trailing side: `mo-nav-rail--trailing` |
| Tokens | `--mo-comp-nav-rail-*`, `--mo-comp-nav-rail-collapsed-*`, `--mo-comp-nav-rail-item-*`, `--mo-comp-nav-rail-expanded-*` |

## Markup

A navigation rail is a `nav` element. Its menu button has `aria-expanded`, and each destination is a link:

```html
<a class="mo-nav-rail__item" href="/editor/media/"><svg aria-hidden="true">…</svg>Media</a>
```

A destination that opens in a new tab has the `open_in_new` icon after its label:

```html
<a class="mo-nav-rail__item" href="https://example.com/gift-cards/" target="_blank" rel="noopener">
  <svg aria-hidden="true">…</svg>Gift cards<svg aria-hidden="true">…</svg>
</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a navigation rail in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the menu that the block's `source` names, and the settings [where it's placed](data.md#where-a-menu-is-placed)
2. Render a `nav` with `mo-nav-rail` and `mo-nav-rail--collapsed` or `mo-nav-rail--expanded`, named by the menu's `name`
3. Render each item as an `a` with `mo-nav-rail__item`, its icon, and its label, and `aria-current` on the open page. In an expanded rail, an item without an icon shows its label only. With `opensInNewTab`, add `target="_blank"`, `rel="noopener"`, and the `open_in_new` icon after the label
4. For an item with `hasPart`, open a level of its own, with a back arrow named like "Back to Main menu". An item with no link is a button that opens the level
5. Add `mo-nav-rail--modal` when it opens over the page, with `popover="manual"` on the rail and its scrim so they lie above everything on the page, and `mo-nav-rail--trailing` when the rail sits on the trailing side, which is where the block's `side` is `Trailing`. Put the menu button on the same side, and keep the focus in it until it closes

## Use a navigation rail in a theme

A theme changes a navigation rail by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the rail, from the variant page's token list
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-nav-rail-item-label-text-color: var(--mo-sys-color-on-surface-variant);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/navigation-rail/specs) of navigation rails in Material 3

## What's missing

None.

## Open questions

None.
