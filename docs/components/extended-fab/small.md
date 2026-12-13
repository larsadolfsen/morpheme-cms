# Small extended FAB

A small extended FAB is an extended floating action button in Material 3's small size.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-extended-fab` `mo-is-small` |
| Tokens | `--mo-comp-extended-fab-small-*`, `--mo-comp-extended-fab-primary-container-*` |

## Example

The HTML of a small extended FAB:

```html
<a class="mo-extended-fab mo-is-small mo-is-primary-container" href="/book/">
  <span class="mo-icon" aria-hidden="true">calendar_month</span>
  <span class="mo-extended-fab__label">Book an appointment</span>
</a>
```

## Tokens

To change the small extended FAB in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.extended-fab.small.json` and `docs/m3-tokens/md.comp.extended-fab.primary-container.json`.

```css
:root {
  --mo-comp-extended-fab-small-container-height: 56px;
  --mo-comp-extended-fab-small-label-text: var(--mo-sys-typescale-title-medium);
  --mo-comp-extended-fab-small-icon-size: 24px;
  --mo-comp-extended-fab-small-container-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-extended-fab-small-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-extended-fab-small-icon-label-space: var(--mo-sys-measurement-space100);
  --mo-comp-extended-fab-small-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-extended-fab-primary-container-container-color: var(--mo-sys-color-primary-container);
  --mo-comp-extended-fab-primary-container-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-extended-fab-primary-container-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-extended-fab-primary-container-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-hovered-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-extended-fab-primary-container-hovered-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-extended-fab-primary-container-hovered-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-hovered-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-focused-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-extended-fab-primary-container-focused-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-extended-fab-primary-container-focused-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-focused-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-pressed-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-extended-fab-primary-container-pressed-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-extended-fab-primary-container-pressed-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-extended-fab-primary-container-pressed-icon-color: var(--mo-sys-color-on-primary-container);
}
```

## Read more

- [Extended FAB](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/extended-fab/specs) and [Guidelines](https://m3.material.io/components/extended-fab/guidelines) of extended FABs in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
