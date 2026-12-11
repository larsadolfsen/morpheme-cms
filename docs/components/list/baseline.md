# Baseline list

The Baseline list shows items in the standard style with square corners and standard colors.

Material 3 marks baseline lists "Not recommended" in Expressive and says to use Expressive lists instead. Use it when a theme wants square corners and standard colors.

## Stored data

```block
"@type": ItemList
view: list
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

## HTML

```html
<ul class="list" role="list" aria-label="Guides">
  <li>
    <a class="list-item" href="/get-started/">
      <img class="list-item-leading-image" src="/media/getting-started.webp" alt="" width="56" height="56">
      <span class="list-item-label-text">Getting started</span>
      <span class="list-item-supporting-text">Build a first site in minutes.</span>
    </a>
  </li>
  <li>
    <a class="list-item" href="/writing/">
      <img class="list-item-leading-image" src="/media/writing.webp" alt="" width="56" height="56">
      <span class="list-item-label-text">Writing</span>
      <span class="list-item-supporting-text">Blocks, views and the editor.</span>
    </a>
  </li>
</ul>
```

The `alt` is empty because the label text already names the item.

## Tokens

A theme overrides these tokens. The values are those of Material 3's token file. See [Specs](specs.md#tokens) for every token.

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

## Read more

- [Lists specs](https://m3.material.io/components/lists/specs) in Material Design 3: the baseline and Expressive list variants and their tokens.
- [Specs](specs.md#tokens): every List token and its value.
