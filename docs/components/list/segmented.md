# Segmented list

A segmented list is a list with `componentType: SegmentedList`, and this page has its stored data, its markup, and the tokens a theme fills.

## Stored data

```block
"@type": ItemList
componentType: SegmentedList
itemListElement:
  - "@type": ListItem
    position: 1
    icon: bolt
    item:
      "@type": Thing
      name: Fast
      description: Static pages served from the edge.
      url: /speed/
  - "@type": ListItem
    position: 2
    icon: shield
    item:
      "@type": Thing
      name: Safe
      description: No database and no plugins to patch.
      url: /security/
```

## HTML

Each row sits on a surface of its own. The `ul` has `mo-list__segmented`:

```html
<ul class="mo-list mo-is-not-prose mo-list__segmented mo-block-list">
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/speed/">
      <span class="mo-list__item-leading mo-list__item-leading-icon">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Fast</span>
        <span class="mo-list__item-supporting">Static pages served from the edge.</span>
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
        <span class="mo-list__item-supporting">No database and no plugins to patch.</span>
      </span>
      <span class="mo-list__item-trailing">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
    </a>
  </li>
</ul>
```

The `svg` content is the icon's paths, left out here. The `alt` is empty because the headline already names the item. An item without a `url` is a `<div class="mo-list__item-container">` in the `<li>`, with no trailing arrow. A list with a row limit sits in a `mo-block-more` wrapper with its Show more button.

## Tokens

```css
:root {
  --mo-comp-list-list-item-segmented-container-color: var(--mo-sys-color-surface);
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

- [List](overview.md), for the fields a list reads, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/lists/specs) of lists in Material 3, for the variant's anatomy, measurements, and tokens
