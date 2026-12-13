# Standard list

A standard list block, with `componentType: StandardList`, shows each entry as a row with square corners, one below the other

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `StandardList` |
| Class | `mo-list` |
| Tokens | `--mo-comp-list-*` |

## Example

A `StandardList` block with 2 entries, each with a square leading image, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7k3",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Getting started",
        "description": "Build a first site in minutes.",
        "image": {
          "@id": "m4gs"
        },
        "url": "/get-started/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Writing",
        "description": "Blocks, components and the editor.",
        "image": {
          "@id": "m5wr"
        },
        "url": "/writing/"
      }
    }
  ]
}
```

## Stored data

- Each `image` is a reference to a media record by its `@id`. The block shows it as a square leading image.
- Each entry has a `url`, so the whole row is one link.

## HTML

The `h2` is the page's own text right above the block, and names the list with `aria-labelledby`:

```html
<h2 id="guides">Guides</h2>
<ul class="mo-list mo-is-not-prose mo-block-list" aria-labelledby="guides">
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
        <span class="mo-list__item-supporting">Blocks, components and the editor.</span>
      </span>
      <span class="mo-list__item-trailing">
        <svg width="24" height="24" fill="currentColor" aria-hidden="true" viewBox="…">…</svg>
      </span>
    </a>
  </li>
</ul>
```

The `svg` content is the icon's paths, left out here. The `alt` is empty because the media records `m4gs` and `m5wr` are marked `decorative`: the headline already names the item. An item without a `url` is a `<div class="mo-list__item-container">` in the `<li>`, with no trailing arrow. A list with a row limit sits in a `mo-block-more` wrapper with its Show more button.

## Tokens

A theme that uses the standard list fills these tokens. The values come from the token file `docs/m3-tokens/md.comp.list.json`.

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

- [List](overview.md), for where Morpheme uses it, the [fields](data.md#fields) a list reads, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/lists/specs) of lists in Material 3, for the variant's anatomy, measurements, and tokens

## What's missing

None.

## Open questions

None.
