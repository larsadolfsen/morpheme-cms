# List

The markup, classes, and tokens of a list, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-list`, with `mo-block-list` on the block |
| Variant classes | Standard list: none<br>Segmented list: `mo-is-segmented` |
| Tokens | `--mo-comp-list-*` |

## Markup

A list is a `ul`, named by the heading right above the block. A row with a `url` is an `a`, and a row without one is a `div`:

```html
<h2 id="features">Features</h2>
<ul class="mo-list mo-is-not-prose mo-block-list" aria-labelledby="features">
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/speed/">
      <span class="mo-list__item-leading mo-list__item-leading-icon">…</span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Fast</span>
        <span class="mo-list__item-supporting">Pages are served from the edge.</span>
      </span>
    </a>
  </li>
</ul>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a list in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Read the block's `componentType` and each entry. See [Data](data.md)
2. Render a `ul` with `mo-list` and `mo-block-list`, named by the heading right above the block with `aria-labelledby`
3. Render each entry as an `li`, with an `a` element when it has a `url`
4. Add `mo-is-segmented` for a segmented list
5. Draw only what the entry has: leading media, label, supporting text, and trailing part
6. Cut the supporting text off with CSS only, so the HTML keeps every line: set the block's `supportingTextLines` on the block as `--mo-comp-list-item-supporting-text-lines`, which the supporting text reads as its `line-clamp`. The default is `2`, and the label doesn't count. Use the three-line item class when a row has more than one line of supporting text or an overline

## Use a list in a theme

A theme changes a list by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the list, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-list-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

## Build a block on the list

A new block can reuse the list's classes, so every theme styles it. An opening hours block shows each day as a row.

1. Create the app's block folder, `src/apps/shop/blocks/opening-hours/`
2. Store the block as an `ItemList` whose entries are `Thing` items. The day is the `name` and the hours are the `description`:

```json
{
  "@type": "ItemList",
  "@id": "o3h5",
  "componentType": "StandardList",
  "itemListElement": [
    { "@type": "ListItem", "@id": "e7d1", "position": 1, "item": { "@type": "Thing", "name": "Monday to Friday", "description": "9:00 to 17:00" } },
    { "@type": "ListItem", "@id": "e7d2", "position": 2, "item": { "@type": "Thing", "name": "Saturday", "description": "10:00 to 14:00" } }
  ]
}
```

3. Render each entry with the list's classes, and a class of the block's own for anything extra:

```html
<h2 id="hours">Opening hours</h2>
<ul class="mo-list mo-block-list mo-block-opening-hours" aria-labelledby="hours">
  <li>
    <div class="mo-list__item-container mo-list__item-two-line">
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Monday to Friday</span>
        <span class="mo-list__item-supporting">9:00 to 17:00</span>
      </span>
    </div>
  </li>
</ul>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/lists/specs) of lists in Material 3

## What's missing

None.

## Open questions

None.
