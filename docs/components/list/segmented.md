# Segmented list

A segmented list block, with `componentType: SegmentedList`, shows each entry as a row on a rounded surface of its own, with a small gap between rows

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `SegmentedList` |
| Class | `mo-list mo-list__segmented` |
| Tokens | `--mo-comp-list-*` |

## Example

A `SegmentedList` block with 2 entries, each with a leading icon, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7k3",
  "componentType": "SegmentedList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "icon": "bolt",
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge.",
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "icon": "shield",
      "item": {
        "@type": "Thing",
        "name": "Safe",
        "description": "There's no plugin to attack.",
        "url": "/security/"
      }
    }
  ]
}
```

## Stored data

- Each `icon` is on the `ListItem`, so it leads the row.
- Each entry has a `url`, so the whole row is one link.

## HTML

Each row sits on a surface of its own, and the `ul` has `mo-list__segmented`. The `h2` is the page's own text right above the block, and names the list with `aria-labelledby`:

```html
<h2 id="features">Features</h2>
<ul class="mo-list mo-is-not-prose mo-list__segmented mo-block-list" aria-labelledby="features">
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

The `svg` content is the icon's paths, left out here. An item without a `url` is a `<div class="mo-list__item-container">` in the `<li>`, with no trailing arrow. A list with a row limit sits in a `mo-block-more` wrapper with its Show more button.

## Tokens

A theme that uses the segmented list fills these tokens. The values come from the token file `docs/m3-tokens/md.comp.list.json`.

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

- [List](overview.md), for where Morpheme uses it, the [fields](data.md#fields) a list reads, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/lists/specs) of lists in Material 3, for the variant's anatomy, measurements, and tokens

## What's missing

None.

## Open questions

None.
