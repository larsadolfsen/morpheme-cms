# Tooltip

What a tooltip's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Show and hide:** a tooltip shows when the pointer rests on its element, on keyboard focus, and on press and hold on a touch screen. A tap on a touch screen shows nothing, and neither does focus that follows a tap. A device with no input that can hover shows no tooltip on pointer rest, and any touch hides an open tooltip. Escape hides it, and so do Enter and Space on the element
- **Time:** a tooltip stays 1.5 seconds after the pointer leaves, so people can read it, and a rich tooltip stays while the pointer is on it. It stays while its element has keyboard focus
- **One at a time:** showing a tooltip hides any other
- **Role:** a plain tooltip, or a rich tooltip with only text, has the `tooltip` role. A rich tooltip with a link or a button doesn't, because a `tooltip` can't hold anything you interact with
- **Plain:** a plain tooltip repeats a name the element already has, so it adds nothing a screen reader needs
- **Rich:** a rich tooltip with a link or a button stays open while the pointer or the focus is on it. Tab moves into it, from top to bottom, and on to the rest of the page, so the focus is never trapped

## Keep it when you extend it

A block or part built on the tooltip keeps these guarantees when it follows these rules:

1. Point to the tooltip with `aria-describedby` from the element it describes
2. Give the element its own name, because a plain tooltip only repeats it
3. Show the tooltip on focus as well as on hover, by keeping it in a `mo-tooltip__anchor`
4. Never put a link or a button in a tooltip with the `tooltip` role

```html
<button type="button" aria-describedby="tip-copy">…</button>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/tooltips/accessibility) of tooltips in Material 3

## What's missing

None.

## Open questions

None.
