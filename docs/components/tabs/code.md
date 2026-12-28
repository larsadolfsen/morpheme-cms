# Tabs

The markup, classes, and tokens of tabs, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-tabs` |
| Variant classes | Primary tabs: `mo-tabs--primary`<br>Secondary tabs: `mo-tabs--secondary` |
| Submenus | `data-submenus-off`: the window sizes that leave out the submenu buttons, like `compact medium` |
| Tokens | `--mo-comp-primary-navigation-tab-*`, `--mo-comp-secondary-navigation-tab-*` |

## Markup

Tabs that open pages are links in a `nav`, with the open page marked by `aria-current`. Tabs that switch views on one screen are buttons in a `focusgroup="tablist nomemory"`, which gives the container the `tablist` role and each button the `tab` role, and the arrow keys move between them. Each panel has the `tabpanel` role and is named by its tab with `aria-labelledby`. The panels of the tabs that aren't selected have `hidden="until-found"`, so find in page can still find their text, and a `beforematch` listener selects the tab whose panel it opens. The HTML starts with `aria-selected="true"` on the selected tab and `hidden` on every other panel:

```html
<div focusgroup="tablist nomemory" aria-label="Media">
  <button type="button" id="images-tab" aria-selected="true" focusgroupstart>Images</button>
</div>
<div role="tabpanel" aria-labelledby="images-tab" tabindex="0">…</div>
```

A panel gets `tabindex="0"` only while nothing inside it can take focus, so the keyboard still reaches its content. The theme's `TabPanel` does this, and the editor and sites use it for the panel of every view tab.

Each variant page has the full markup and the tokens a theme fills.

## Use tabs in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the menu that a tabs block's `source` names, or the block's entries. See [Data](data.md)
2. For tabs that open pages, render a `nav` with `mo-tabs` and `mo-tabs--primary` or `mo-tabs--secondary`, and each tab as an `a` with `aria-current="page"` on the open page. For a menu item with `opensInNewTab`, add `target="_blank"`, `rel="noopener"`, and the `open_in_new` icon after the label
3. For tabs that switch views on one screen, use `focusgroup="tablist nomemory"` with `focusgroupstart` on the selected tab, `aria-selected` on the selected tab, and `role="tabpanel"` with `aria-labelledby` on each panel. Hide the other panels with `hidden="until-found"`, and don't add `aria-controls`
4. Scroll the row sideways when the tabs don't fit, and scroll the chosen tab into view

## Use tabs in a theme

A theme changes tabs by setting their tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the variant, from the variant page's token list
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-primary-navigation-tab-active-indicator-color: var(--mo-sys-color-tertiary);
}
```

## Build a block on tabs

A new block can reuse the tabs' classes, so every theme styles it. A "Next steps" block links the pages of a guide.

1. Create the app's block folder, `src/apps/shop/blocks/guide-steps/`
2. Store the block as an `ItemList` whose entries refer to pages, like the tabs block:

```json
{
  "@type": "ItemList",
  "@id": "g2s6",
  "componentType": "PrimaryTabs",
  "itemListElement": [
    { "@type": "ListItem", "@id": "t1a2", "position": 1, "name": "Prepare", "icon": "list", "item": { "@id": "p8x2k" } }
  ]
}
```

3. Render it with the tabs' classes, and a class of the block's own:

```html
<nav class="mo-tabs mo-tabs--primary mo-block-guide-steps" aria-label="Guide">
  <a href="/guide/prepare/" aria-current="page">Prepare</a>
</nav>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/tabs/specs) of Tabs in Material 3

## What's missing

None.

## Open questions

None.
