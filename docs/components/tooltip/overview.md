# Tooltip

A tooltip names an icon button or adds a short note when you point at it

- Use a tooltip to name an icon button or to add a short note
- Two variants: plain, rich
- A tooltip is not stored, and the editor writes it from its own texts
- A tooltip shows when the pointer rests on its element, on keyboard focus, and on press and hold on a touch screen
- A tooltip hides 1.5 seconds after the pointer leaves, when focus leaves, and on Escape. Only one is open at a time

## Variants

There are two tooltip variants. The variant you use depends on whether the tooltip holds more than a name.

| Variant |
| :--- |
| [Plain tooltip](plain.md) |
| [Rich tooltip](rich.md) |

## When to use a tooltip

1. Use a plain tooltip to name an icon button or a short label
2. Use a rich tooltip for a short note with a title, or with a link or a button
3. Use text in the page when people need the information without pointing at anything
4. Use a [dialog](../dialog/overview.md) when the information needs an answer

## Placement

A plain tooltip sits above its element, 4px away, and under it in a top app bar. A rich tooltip sits under its element, from its start. Each moves to the other side of the element, and then along it, to stay 8px inside the window. A tooltip is in the top layer, so no parent clips it, and it never covers its element.

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Container | The surface of the tooltip |
| Supporting text | The name or the note |
| Subhead, actions | A title, a link, or a button, on a rich tooltip only |

## Example

A plain tooltip on an icon button:

```html
<span class="mo-tooltip__anchor" data-tooltip>
  <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Copy link" aria-describedby="tip-copy">
    <svg aria-hidden="true">…</svg>
  </button>
  <span id="tip-copy" class="mo-tooltip mo-tooltip--plain" role="tooltip" popover="manual">Copy link</span>
</span>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/tooltips/overview), [Specs](https://m3.material.io/components/tooltips/specs), [Guidelines](https://m3.material.io/components/tooltips/guidelines), and [Accessibility](https://m3.material.io/components/tooltips/accessibility) of tooltips in Material 3

## What's missing

None.

## Open questions

None.
