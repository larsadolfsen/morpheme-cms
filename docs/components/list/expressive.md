# Expressive list

The Expressive list shows items as a segmented list with round corners that change shape on hover, focus and press.

Material 3 recommends it for new designs. On the web, Material 3 builds expressive lists on top of baseline lists, and the web availability of Expressive is "Unavailable".

## Stored data

```block
"@type": ItemList
view: list
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    icon: bolt
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
    icon: shield
    url: /security/
  - name: Simple
    description: One block per list, in plain text.
    icon: edit
    url: /writing/
```

## HTML

```html
<ul class="list segmented" role="list" aria-label="Features">
  <li>
    <a class="list-item" href="/speed/">
      <span class="list-item-leading-icon" aria-hidden="true">bolt</span>
      <span class="list-item-label-text">Fast</span>
      <span class="list-item-supporting-text">Static pages served from the edge.</span>
    </a>
  </li>
  <li>
    <a class="list-item" href="/security/">
      <span class="list-item-leading-icon" aria-hidden="true">shield</span>
      <span class="list-item-label-text">Safe</span>
      <span class="list-item-supporting-text">No database and no plugins to patch.</span>
    </a>
  </li>
  <li>
    <a class="list-item" href="/writing/">
      <span class="list-item-leading-icon" aria-hidden="true">edit</span>
      <span class="list-item-label-text">Simple</span>
      <span class="list-item-supporting-text">One block per list, in plain text.</span>
    </a>
  </li>
</ul>
```

## Tokens

A theme overrides these tokens. The values are those of Material 3's token file. See [Specs](specs.md#tokens) for every token.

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

- [Lists specs](https://m3.material.io/components/lists/specs) in Material Design 3: the Expressive list, its shape morphing and its tokens.
- [Lists overview](https://m3.material.io/components/lists/overview) in Material Design 3: web availability of Expressive lists.
- [Specs](specs.md#tokens): every List token and its value.
