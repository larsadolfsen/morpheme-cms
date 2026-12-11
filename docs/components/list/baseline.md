# Baseline list

The Baseline list shows items in the standard or the segmented variant, which a writer picks with `variant`.

Material 3 marks baseline lists "Not recommended" in Expressive. A list without a `variant` is `standard`.

## Stored data

The standard variant, with a leading image on each item:

```block
"@type": ItemList
view: list
variant: standard
itemListElement:
  - name: Getting started
    description: Build a first site in minutes.
    image: /media/getting-started.webp
    url: /get-started/
  - name: Writing
    description: Blocks, views and the editor.
    image: /media/writing.webp
    url: /writing/
```

The segmented variant, with a leading icon on each item:

```block
"@type": ItemList
view: list
variant: segmented
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    icon: bolt
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
    icon: shield
    url: /security/
```

## HTML

The standard variant. A writer chose a square leading image, so each item has a leading image:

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

The segmented variant adds `mo-list__segmented` to the `<ul>`:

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

The values are those of Material 3's token file. See [Specs](specs.md#tokens) for every token.

The standard variant:

```css
:root {
  --mo-list-list-item-container-color: var(--mo-color-surface);
  --mo-list-list-item-container-shape: var(--mo-shape-corner-none);
  --mo-list-list-item-leading-image-shape: var(--mo-shape-corner-none);
  --mo-list-list-item-label-text-color: var(--mo-color-on-surface);
  --mo-list-list-item-supporting-text-color: var(--mo-color-on-surface-variant);
  --mo-list-focus-indicator-color: var(--mo-color-secondary);
}
```

The segmented variant:

```css
:root {
  --mo-list-list-item-segmented-container-color: var(--mo-color-surface);
  --mo-list-segmented-gap: 2px;
  --mo-list-container-shape: var(--mo-shape-corner-large);
  --mo-list-list-item-container-expressive-shape: var(--mo-shape-corner-extra-small);
  --mo-list-list-item-hovered-container-expressive-shape: var(--mo-shape-corner-medium);
  --mo-list-list-item-focused-container-expressive-shape: var(--mo-shape-corner-large);
  --mo-list-list-item-pressed-container-expressive-shape: var(--mo-shape-corner-large);
  --mo-list-list-item-label-text-color: var(--mo-color-on-surface);
  --mo-list-list-item-supporting-text-color: var(--mo-color-on-surface-variant);
  --mo-list-list-item-leading-icon-color: var(--mo-color-on-surface-variant);
  --mo-list-focus-indicator-color: var(--mo-color-secondary);
}
```

## Read more

- [Lists specs](https://m3.material.io/components/lists/specs) in Material Design 3: the list variants and their tokens.
- [Specs](specs.md#tokens): every List token and its value.
