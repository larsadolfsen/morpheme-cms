# List

The markup, classes, and tokens of a list

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-list`, with `mo-block-list` on the block |
| Variant classes | Standard list: none<br>Segmented list: `mo-list__segmented` |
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

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/lists/specs) of lists in Material 3

## What's missing

None.

## Open questions

None.
