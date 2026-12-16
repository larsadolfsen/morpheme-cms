# Snackbar

The markup, classes, and tokens of a snackbar, and how to use and extend them in an app or a theme

## Example

The HTML of the snackbar that confirms a copied link:

```html
<div class="mo-snackbar" popover="manual">
  <p class="mo-snackbar__supporting-text">Link copied</p>
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-snackbar` |
| Tokens | `--mo-comp-snackbar-*` |

## Markup

A snackbar is a `popover="manual"`, so it stays in the top layer until it is dismissed or its time is up, and a light dismiss never closes it. It goes in one container on the page, a `region` named "Notifications", and the page reads it out with `ariaNotify()`, so a screen reader hears it without the focus moving. The text it reads is the supporting text, with "Actions available" after it when the snackbar has an action:

```html
<div role="region" aria-label="Notifications">
  <div id="published" class="mo-snackbar" popover="manual">
    <p class="mo-snackbar__supporting-text">Page published</p>
    <button type="button" class="mo-button mo-is-text">View</button>
    <button type="button" class="mo-icon-button mo-is-standard" aria-label="Close" popovertarget="published" popovertargetaction="hide"><svg aria-hidden="true">…</svg></button>
  </div>
</div>
```

```js
snackbar.showPopover();
document.ariaNotify('Page published. Actions available');
```

A snackbar for a task that is still running holds a [linear progress indicator](../progress-indicator/linear.md) along its lower edge, and stays until the task is done:

```html
<div class="mo-snackbar" popover="manual">
  <p class="mo-snackbar__supporting-text">Saved. Publishing to the website.</p>
  <progress class="mo-progress-indicator mo-is-linear mo-snackbar__progress" aria-label="Publishing your changes to the website"></progress>
</div>
```

A snackbar doesn't show while a modal dialog is open, and shows when the dialog closes. Its action repeats one that is always available elsewhere.

## Tokens

To change the snackbar in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.snackbar`.

```css
:root {
  --mo-comp-snackbar-container-color: var(--mo-sys-color-inverse-surface);
  --mo-comp-snackbar-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-snackbar-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-snackbar-container-shape: var(--mo-sys-shape-corner-extra-small);
  --mo-comp-snackbar-with-single-line-container-height: 48px;
  --mo-comp-snackbar-with-two-lines-container-height: 68px;
  --mo-comp-snackbar-action-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-snackbar-action-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-snackbar-action-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-snackbar-action-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-snackbar-action-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-snackbar-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-size: 24px;
  --mo-comp-snackbar-supporting-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-supporting-text-font: var(--mo-sys-typescale-body-medium-font);
  --mo-comp-snackbar-supporting-text-line-height: var(--mo-sys-typescale-body-medium-line-height);
  --mo-comp-snackbar-supporting-text-size: var(--mo-sys-typescale-body-medium-size);
  --mo-comp-snackbar-supporting-text-tracking: var(--mo-sys-typescale-body-medium-tracking);
  --mo-comp-snackbar-supporting-text-weight: var(--mo-sys-typescale-body-medium-weight);
  --mo-comp-snackbar-action-hover-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-hover-state-layer-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-snackbar-icon-hover-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-snackbar-icon-hover-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-action-focus-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-focus-state-layer-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-snackbar-icon-focus-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-snackbar-icon-focus-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-action-pressed-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-pressed-state-layer-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-snackbar-icon-pressed-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-snackbar-icon-pressed-icon-color: var(--mo-sys-color-inverse-on-surface);
}
```

## Use a snackbar in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Render a `div` with `mo-snackbar` and `popover="manual"` in the page's Notifications `region`, near the lower edge of the screen, and open it with `showPopover()`
2. Put the message in a `p` with `mo-snackbar__supporting-text`
3. Add the action as a text button after the message, when there is one
4. Remove the snackbar after a time that lets people read it, and keep one with an action until it is dismissed

## Use a snackbar in a theme

A theme changes a snackbar by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the snackbar, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-snackbar-container-color: var(--mo-sys-color-inverse-surface);
  --mo-comp-snackbar-container-shape: var(--mo-sys-shape-corner-small);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/snackbar/specs) of snackbars in Material 3

## What's missing

None.

## Open questions

None.
