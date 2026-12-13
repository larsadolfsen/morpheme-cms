# Icon button

An icon button is a button with only an icon, like share or close

- Four variants: standard, filled, tonal, outlined
- On the site: share, move a carousel, close a promotion, and open the menu
- In the editor: actions in app bars, toolbars, list rows, and sheets

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-icon-button` |
| Variant classes | Standard icon button: `mo-is-standard`<br>Filled icon button: `mo-is-filled`<br>Tonal icon button: `mo-is-tonal`<br>Outlined icon button: `mo-is-outlined` |
| Tokens | `--mo-comp-icon-button-standard-*`, `--mo-comp-icon-button-filled-*`, `--mo-comp-icon-button-tonal-*`, `--mo-comp-icon-button-outlined-*` |

## Example

The HTML of a standard icon button that copies a post's address:

```html
<button type="button" class="mo-icon-button mo-is-standard" aria-label="Copy link">
  <span class="mo-icon" aria-hidden="true">link</span>
</button>
```

## Variants

| Variant |
| :--- |
| [Standard icon button](standard.md) |
| [Filled icon button](filled.md) |
| [Tonal icon button](tonal.md) |
| [Outlined icon button](outlined.md) |

Material 3 also gives an icon button a size, from extra small to extra large, a width (narrow, default, or wide), and a toggle option. The editor uses them all.

## Where Morpheme uses it

- **Site:** Icon buttons share a post, move a carousel, close a promotion, and open the menu from the header.
- **Editor:** Icon buttons hold the actions in the editor's app bars, toolbars, list rows, and sheets.

## Markup

An icon button is a `button` element, or an `a` element when it opens a page. Its name is in `aria-label`, because it has no visible label:

```html
<a class="mo-icon-button mo-is-standard" href="https://www.linkedin.com/sharing/share-offsite/?url=…" aria-label="Share on LinkedIn">
  <span class="mo-icon" aria-hidden="true">share</span>
</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- An icon button's name describes its action, like "Copy link", never the icon.
- On the web, an icon button shows its name in a [plain tooltip](../tooltip/plain.md) on hover and on focus.
- A toggle icon button has `aria-pressed`. Its icon is outlined when off and filled when on.
- Each icon button is one tab stop. Space or Enter activates it.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every icon button.

## Deviations from Material 3

None.

## Read more

- [Tooltip](../tooltip/overview.md), for the name an icon button shows on hover
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/icon-buttons/overview), [Specs](https://m3.material.io/components/icon-buttons/specs), [Guidelines](https://m3.material.io/components/icon-buttons/guidelines), and [Accessibility](https://m3.material.io/components/icon-buttons/accessibility) of icon buttons in Material 3

## What's missing

None.

## Open questions

None.
