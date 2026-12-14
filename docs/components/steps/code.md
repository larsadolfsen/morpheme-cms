# Steps

The markup, classes, and tokens of steps

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-block-steps` |
| Variant classes | None |
| Tokens | None of its own: `--mo-comp-list-list-item-*` and `--mo-comp-divider-*` |

## Markup

Steps are an `ol`. The number is drawn in the markup and hidden from screen readers, because the list's own numbering isn't used:

```html
<ol class="mo-block-steps">
  <li class="mo-block-steps__step">
    <span aria-hidden="true" class="mo-block-steps__step-number">1</span>
    <div class="mo-block-steps__step-body">
      <h3 class="mo-block-steps__step-title">Install</h3>
      <p class="mo-block-steps__step-text">Run the installer and open the editor.</p>
    </div>
  </li>
  <li class="mo-block-steps__step">
    <span aria-hidden="true" class="mo-block-steps__step-number">2</span>
    <div class="mo-block-steps__step-body">
      <h3 class="mo-block-steps__step-title">Write</h3>
      <p class="mo-block-steps__step-text">Add a page and write its first block.</p>
    </div>
  </li>
  <li class="mo-block-steps__step">
    <span aria-hidden="true" class="mo-block-steps__step-number">3</span>
    <div class="mo-block-steps__step-body">
      <h3 class="mo-block-steps__step-title">Publish</h3>
      <p class="mo-block-steps__step-text">Publish the site from the editor.</p>
    </div>
  </li>
</ol>
```

The `h3` is one level below the heading right above the block.

## Tokens

Steps have no tokens of their own. If you make a theme, fill the tokens of the parts they use:

```css
:root {
  --mo-comp-list-list-item-leading-avatar-color: var(--mo-sys-color-primary-container);
  --mo-comp-list-list-item-leading-avatar-label-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-list-list-item-leading-avatar-size: 40px;
  --mo-comp-list-list-item-between-space: var(--mo-sys-measurement-space150);
  --mo-comp-list-list-item-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-list-list-item-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-divider-color: var(--mo-sys-color-outline-variant);
  --mo-comp-divider-thickness: 1px;
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token

## What's missing

None.

## Open questions

None.
