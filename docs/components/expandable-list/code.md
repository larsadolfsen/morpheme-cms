# Expandable list

The markup, classes, and tokens of an expandable list, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-list mo-list--expand`, with `mo-block-accordion` on the block |
| Variant classes | Standard expandable list: none<br>Segmented expandable list: `mo-list--segmented` |
| Tokens | `--mo-comp-list-expand-*` |

## Markup

Each row is a native `details` with a `summary`, in a `ul`. When `singleOpen` is `true`, every `details` in the list has the same `name`, so the browser keeps one row open at a time. When it's `false`, the `details` have no `name`, and any number of rows can be open. This example has `singleOpen` set to `true`:

```html
<ul class="mo-list mo-list--not-prose mo-list--expand mo-block-accordion">
  <li>
    <details class="mo-list__item-expand" name="expand-0">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Can I use my own domain?</span>
        </span>
        <span class="mo-list__item-expand-icon" aria-hidden="true"><svg></svg></span>
      </summary>
      <div class="mo-list__item-expand-body">
        <div class="mo-block-accordion__answer">
          <p>Yes. Add it in the site's settings and point its DNS to Morpheme.</p>
        </div>
      </div>
    </details>
  </li>
  <li>
    <details class="mo-list__item-expand" name="expand-0">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Is there a free plan?</span>
        </span>
        <span class="mo-list__item-expand-icon" aria-hidden="true"><svg></svg></span>
      </summary>
      <div class="mo-list__item-expand-body">
        <div class="mo-block-accordion__answer">
          <p>Yes. One site with a Morpheme address is free.</p>
        </div>
        <div class="mo-block-accordion__row-links">
          <a class="mo-button mo-button--text" href="/pricing/">Read more</a>
        </div>
      </div>
    </details>
  </li>
</ul>
```

## Tokens

An expandable list has no tokens of its own. It takes the List - Expand tokens:

```css
.mo-block-accordion {
  border-radius: var(--mo-comp-list-expand-container-shape);
}

.mo-block-accordion .mo-list__item-expand[open] {
  background-color: var(--mo-comp-list-expand-expanded-list-item-container-color);
}

.mo-block-accordion .mo-list__item-expand[open] .mo-list__item-expand-icon {
  background-color: var(--mo-comp-list-expand-expanded-list-item-trailing-icon-container-color);
}
```

## Use an expandable list in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Read the block's `componentType`, `singleOpen`, and each entry. See [Data](data.md)
2. Render a `ul` with `mo-list`, `mo-list--expand`, and `mo-block-accordion`
3. Render each entry as an `li` with a `details` element and a `summary` that holds the `name`
4. Put the `description` in the part that opens, and give the `details` elements the same `name` when `singleOpen` is `true`

## Use an expandable list in a theme

A theme changes an expandable list by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the expandable list, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-list-expand-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

## Build a block on the expandable list

A new block can reuse the expandable list's classes, so every theme styles it. An FAQ block shows each question as a row that opens its answer.

1. Create the app's block folder, `src/apps/help/blocks/faq/`
2. Store the block as an `ItemList` whose entries are `Question` items. The answer is the `description`:

```json
{
  "@type": "ItemList",
  "@id": "f2q9",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    { "@type": "ListItem", "@id": "e4q1", "position": 1, "item": { "@type": "Question", "name": "Is there a free plan?", "description": "Yes. One site with a Morpheme address is free." } }
  ]
}
```

3. Render each entry with the expandable list's classes, and a class of the block's own for anything extra:

```html
<ul class="mo-list mo-list--expand mo-block-accordion mo-block-faq">
  <li>
    <details class="mo-list__item-expand" name="faq">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Is there a free plan?</span>
        </span>
      </summary>
      <div class="mo-list__item-expand-body">
        <p>Yes. One site with a Morpheme address is free.</p>
      </div>
    </details>
  </li>
</ul>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/lists/specs) of expandable lists in Material 3

## What's missing

None.

## Open questions

None.
