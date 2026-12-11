# Baseline list

A baseline list is a list with `componentType: BaselineList`, and this page has its stored data, its markup, and the tokens a theme fills.

## Stored data

```block
"@type": ItemList
componentType: BaselineList
itemListElement:
  - "@type": ListItem
    position: 1
    item:
      "@type": Thing
      name: Getting started
      description: Build a first site in minutes.
      image: /media/getting-started.webp
      url: /get-started/
  - "@type": ListItem
    position: 2
    item:
      "@type": Thing
      name: Writing
      description: Blocks, views and the editor.
      image: /media/writing.webp
      url: /writing/
```

The block shows each `image` as a square leading image.

## HTML

```html
<ul class="mo-list mo-is-not-prose mo-block-list">
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/get-started/">
      <span class="mo-list__item-leading mo-list__item-leading-image">
        <img src="/media/getting-started.webp" alt="" class="mo-list__item-image" loading="lazy">
      </span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Getting started</span>
        <span class="mo-list__item-supporting">Build a first site in minutes.</span>
      </span>
      <span class="mo-list__item-trailing">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
    </a>
  </li>
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/writing/">
      <span class="mo-list__item-leading mo-list__item-leading-image">
        <img src="/media/writing.webp" alt="" class="mo-list__item-image" loading="lazy">
      </span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Writing</span>
        <span class="mo-list__item-supporting">Blocks, views and the editor.</span>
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
  --mo-comp-list-list-item-container-color: var(--mo-sys-color-surface);
  --mo-comp-list-list-item-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-list-list-item-leading-image-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-list-list-item-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-list-list-item-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-list-focus-indicator-color: var(--mo-sys-color-secondary);
}
```

## Read more

- [List](overview.md), for the fields a list reads, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/lists/specs) of lists in Material 3, for the variant's anatomy, measurements, and tokens
