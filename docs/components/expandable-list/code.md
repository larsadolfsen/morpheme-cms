# Expandable list

The markup, classes, and tokens of an expandable list, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-list mo-list--expand`, with `mo-block-accordion` on the block |
| Variant classes | Standard expandable list: none<br>Segmented expandable list: `mo-list--segmented` |
| Tokens | `--mo-comp-list-expand-*`<br>Row color of the segmented variant: `--mo-comp-list-list-item-segmented-container-color` |

## Markup

Each row is a native `details` with a `summary`, in a `ul`. When `singleOpen` is `true`, every `details` in the list has the same `name`, so the browser keeps one row open at a time. When it's `false`, the `details` have no `name`, and any number of rows can be open. This example has `singleOpen` set to `true`:

```html
<ul class="mo-list mo-list--expand mo-block-accordion">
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

An expandable list has no tokens of its own. It takes the List - Expand tokens, and the rows of the segmented variant take their color from `--mo-comp-list-list-item-segmented-container-color`:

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

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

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

## Add actions to a row

A `summary` can't hold a button or a field, so a row with actions in its head keeps its open state in your code instead of in a `details`. The row is a `div`, and the caret is a `button` with `aria-expanded`. The caret's target covers the whole head, and the actions sit above it, so a tap on the name opens the row and a tap on an action runs the action. A closed row has no `open` attribute. On the `div`, `open` does nothing in the browser: it is the attribute the theme's styles read for an open row, and they close the body and glide it open and shut. Use it for rows people edit, such as a list of questions where each row can move or be removed:

```html
<ul class="mo-list mo-is-not-prose mo-is-segmented mo-is-expand">
  <li>
    <div class="mo-list__item-expand" open>
      <div class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Can I use my own domain?</span>
        </span>
        <span class="mo-list__item-expand-actions">
          <button type="button" class="mo-icon-button mo-is-standard" aria-label="Remove Can I use my own domain?"><svg></svg></button>
        </span>
        <button
          type="button"
          class="mo-list__item-expand-icon mo-list__item-expand-button mo-list__item-expand-button--row"
          aria-expanded="true"
          aria-label="Can I use my own domain?"
        >
          <svg></svg>
        </button>
      </div>
      <div class="mo-list__item-expand-body">
        <p>Yes. Add it in the site's settings and point its DNS to Morpheme.</p>
      </div>
    </div>
  </li>
</ul>
```

1. Keep the open state in your code, and set `open` on the row and `aria-expanded` on the caret together
2. Put the actions in `mo-list__item-expand-actions`, before the caret
3. Add `mo-list__item-expand-button--row` to the caret when the whole head should open the row. Leave it off when the head holds fields, so the caret alone opens the row
4. Give the caret the row's name as its `aria-label`

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/lists/specs) of expandable lists in Material 3

## What's missing

None.

## Open questions

None.
