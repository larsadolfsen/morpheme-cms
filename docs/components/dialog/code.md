# Dialog

The markup, classes, and tokens of a dialog

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Basic dialog: `mo-dialog`<br>Full-screen dialog: `mo-full-screen-dialog` |
| Variant classes | None |
| Tokens | `--mo-comp-dialog-*`, `--mo-comp-full-screen-dialog-*` |

## Markup

A dialog is a `dialog` element, named by its headline. A basic dialog has the `alertdialog` role and is described by its supporting text, and a full-screen dialog keeps the `dialog` role. A modal dialog opens with `showModal()`. The cookie banner is a `region` with the dialog's surface, and opens without blocking the page:

```html
<div class="mo-dialog" role="region" aria-label="Cookies">
  <p class="mo-dialog__headline">We use cookies</p>
  <div class="mo-dialog__actions">
    <button type="button" class="mo-button mo-is-outlined">No, thanks</button>
    <button type="button" class="mo-button mo-is-filled">Yes, thanks</button>
  </div>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/dialogs/specs) of dialogs in Material 3

## What's missing

None.

## Open questions

None.
