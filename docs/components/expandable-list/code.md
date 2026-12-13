# Expandable list

The markup, classes, and tokens of an expandable list

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-list mo-list__expand`, with `mo-block-accordion` on the block |
| Variant classes | Standard expandable list: none<br>Segmented expandable list: `mo-block-accordion__segmented` |
| Tokens | `--mo-comp-list-expand-*` |

## Markup

Each row is a native `details` with a `summary`, in a `ul`. When `singleOpen` is `true`, every `details` in the list has the same `name`, so the browser keeps one row open at a time. When it's `false`, the `details` have no `name`, and any number of rows can be open. This example has `singleOpen` set to `true`:

```html
<ul class="mo-list mo-is-not-prose mo-list__expand mo-block-accordion">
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
          <a class="mo-button mo-is-text" href="/pricing/">Read more</a>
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

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/lists/specs) of expandable lists in Material 3

## What's missing

None.

## Open questions

None.
