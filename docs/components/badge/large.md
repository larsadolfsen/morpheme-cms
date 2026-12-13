# Large badge

A large badge holds a count or a short label of up to four characters, like 999+

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-badge` `mo-is-large` |
| Tokens | `--mo-comp-badge-*` |

## Example

The HTML of a large badge:

```html
<span class="mo-badge mo-is-large" aria-hidden="true">999+</span>
```

## Tokens

To change the large badge in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token file `docs/m3-tokens/md.comp.badge.json`.

```css
:root {
  --mo-comp-badge-color: var(--mo-sys-color-error);
  --mo-comp-badge-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-badge-size: 6px;
  --mo-comp-badge-large-color: var(--mo-sys-color-error);
  --mo-comp-badge-large-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-badge-large-size: 16px;
  --mo-comp-badge-large-label-text-color: var(--mo-sys-color-on-error);
  --mo-comp-badge-large-label-text-font: var(--mo-sys-typescale-label-small-font);
  --mo-comp-badge-large-label-text-line-height: var(--mo-sys-typescale-label-small-line-height);
  --mo-comp-badge-large-label-text-size: var(--mo-sys-typescale-label-small-size);
  --mo-comp-badge-large-label-text-tracking: var(--mo-sys-typescale-label-small-tracking);
  --mo-comp-badge-large-label-text-weight: var(--mo-sys-typescale-label-small-weight);
}
```

## Read more

- [Badge](overview.md), for where Morpheme uses it, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/badges/specs) and [Guidelines](https://m3.material.io/components/badges/guidelines) of badges in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
