# Segmented list

A segmented list block, with `componentType: SegmentedList`, shows each entry as a row on its own rounded surface, with a small gap between rows

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `SegmentedList` |
| Class | `mo-list mo-list--segmented` |
| Tokens | `--mo-comp-list-*` |

## HTML

Each row sits on a surface of its own, and the `ul` has `mo-list--segmented`. The `h2` is the page's own text right above the block, and names the list with `aria-labelledby`:

```html
<h2 id="features">Features</h2>
<ul class="mo-list mo-list--segmented mo-block-list" aria-labelledby="features">
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/speed/">
      <span class="mo-list__item-leading mo-list__item-leading-icon">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Fast</span>
        <span class="mo-list__item-supporting">Pages are served from the edge.</span>
      </span>
      <span class="mo-list__item-trailing">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
    </a>
  </li>
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/security/">
      <span class="mo-list__item-leading mo-list__item-leading-icon">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Safe</span>
        <span class="mo-list__item-supporting">There's no plugin to attack.</span>
      </span>
      <span class="mo-list__item-trailing">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
    </a>
  </li>
</ul>
```

The `svg` content is the icon's paths, left out here. An item without a `url` is a `<div class="mo-list__item-container">` in the `<li>`, with no trailing arrow. A list with a row limit sits in a `mo-list__more` wrapper with its Show more button.

## Tokens

A theme that uses the segmented list fills these tokens. The values come from the token set `md.comp.list`. A row's color is Morpheme's choice: `surface-container` stands out from the page's `surface`, so each row and the gaps between them show.

```css
:root {
  --mo-comp-list-list-item-segmented-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-list-segmented-gap: 2px;
  --mo-comp-list-container-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-list-list-item-container-expressive-shape: var(--mo-sys-shape-corner-extra-small);
  --mo-comp-list-list-item-hovered-container-expressive-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-list-list-item-focused-container-expressive-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-list-list-item-pressed-container-expressive-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-list-list-item-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-list-list-item-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-list-list-item-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-list-focus-indicator-color: var(--mo-sys-color-secondary);
}
```

## Read more

- [Data](data.md), for what the block stores. Every variant stores the same data, with its own `componentType`
- [List](overview.md), for where it's used, the [fields](data.md#fields) a list reads, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/lists/specs) of lists in Material 3, for the variant's anatomy, measurements, and tokens

## What's missing

None.

## Open questions

None.
