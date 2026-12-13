# Tooltip

A tooltip names an icon button or adds a short note when you point at it

- Two variants: plain, rich
- Used in the editor, to name icon buttons and tell more about a notice
- Not stored: the editor writes it from its own texts

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-tooltip` |
| Variant classes | Plain tooltip: `mo-is-plain`<br>Rich tooltip: `mo-is-rich` |
| Tokens | `--mo-comp-plain-tooltip-*`, `--mo-comp-rich-tooltip-*` |

## Example

The HTML of a plain tooltip on an icon button:

```html
<button type="button" class="mo-icon-button mo-is-standard" aria-label="Copy link" aria-describedby="tip-copy">
  <span class="mo-icon" aria-hidden="true">link</span>
</button>
<span id="tip-copy" class="mo-tooltip mo-is-plain" role="tooltip" popover="hint">Copy link</span>
```

## Variants

| Variant |
| :--- |
| [Plain tooltip](plain.md) |
| [Rich tooltip](rich.md) |

## Where Morpheme uses it

- **Editor:** Tooltips name icon buttons and tell more about a notice, like an update.

## Markup

A tooltip has the `tooltip` role, and the element it describes points to it with `aria-describedby`:

```html
<button type="button" aria-describedby="tip-copy">…</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A tooltip has the `tooltip` role. It shows on hover and on focus, and Escape hides it.
- A plain tooltip repeats a name the element already has, so it adds nothing a screen reader needs.
- A rich tooltip with a link or buttons stays open while the pointer or the focus is on it.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/tooltips/overview), [Specs](https://m3.material.io/components/tooltips/specs), [Guidelines](https://m3.material.io/components/tooltips/guidelines), and [Accessibility](https://m3.material.io/components/tooltips/accessibility) of tooltips in Material 3

## What's missing

None.

## Open questions

None.
