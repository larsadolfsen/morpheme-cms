# Dialog

The markup, classes, and tokens of a dialog, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Basic dialog: `mo-dialog`<br>Full-screen dialog: `mo-dialog mo-dialog--full-screen` |
| Variant classes | None |
| Tokens | `--mo-comp-dialog-*`, `--mo-comp-full-screen-dialog-*` |

## Markup

A dialog is a `dialog` element, named by its headline. A basic dialog has the `alertdialog` role and is described by its supporting text, and a full-screen dialog keeps the `dialog` role. A modal dialog opens with `showModal()`, or from a button with `command="show-modal"` and `commandfor` set to the dialog's `id`, with no script. A basic dialog closes with Escape or its buttons, because it asks for an answer. A dialog that is only a surface to look at can add `closedby="any"`, so a tap on the scrim closes it too. Set `overscroll-behavior: contain` on `dialog:modal`, and `overflow: hidden` with `overscroll-behavior: contain` on `dialog::backdrop`, so a scroll inside the dialog or over the scrim never moves the page behind it. The cookie banner is a `region` with the dialog's surface, and opens without blocking the page:

```html
<div class="mo-dialog" role="region" aria-label="Cookies">
  <p class="mo-dialog__headline">We use cookies</p>
  <div class="mo-dialog__actions">
    <button type="button" class="mo-button mo-button--outlined">No, thanks</button>
    <button type="button" class="mo-button mo-button--filled">Yes, thanks</button>
  </div>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a dialog in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

For a promotion, make a promotion block that names `BasicDialog`. Morpheme opens and closes it, and your block draws the box. See [Promotions from an app](../../apps/promotions.md). For any other dialog:

1. Render a `dialog` element with `mo-dialog`, `role="alertdialog"`, and `aria-labelledby` and `aria-describedby` for its headline and text. See [Basic dialog](basic.md) for the full markup
2. Open it only once the page has loaded, never while the cookie banner or another dialog is open
3. Move the focus to the first control when it opens, and back where it was when it closes

## Use a dialog in a theme

A theme changes a dialog by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the dialog, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-dialog-container-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-dialog-container-shape: var(--mo-sys-shape-corner-large);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/dialogs/specs) of dialogs in Material 3

## What's missing

None.

## Open questions

None.
