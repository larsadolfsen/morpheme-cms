# Grids and spacing

Density sets how much fits on screen, and a person can choose it as long as every target stays at least 48px

- Density is a choice for the person, and it never changes with the breakpoint or the orientation
- The scale starts at 0, the default, and goes down to -3 as space shrinks
- Each step takes 4px off a component's height or its vertical padding
- A target is never smaller than 48 by 48px
- Dense layouts suit tables, lists, and long forms, and not dialogs, snackbars, or menus

## Information density

Information density is how much content shows in a given space. A layout makes it higher by tightening margins, spacers, and padding. A data-heavy view, like a [data table](../../../components/table/overview.md), gains from it, and a page that has one message gains from space.

- **Opt in:** a person turns density up. A theme doesn't apply it by default
- **Settings stay usable:** the controls for density use the default size
- **Per device:** a person may want a dense desktop and a roomy phone, so density isn't tied to a breakpoint

## Component scaling

Component scaling shrinks one component's own padding. It's separate from the layout's density, and both can be used together.

- **Scale:** 0 is the default, then -1, -2, -3, each 4px tighter
- **Centered:** the label and the input stay centered in the component
- **Type:** text keeps its size
- **Not for focused tasks:** don't scale a menu, because it shrinks the target. Don't scale a snackbar or a dialog, because they tell a person about a change

## Targets

A target is the area a person can tap or click. It stays at least 48 by 48 CSS pixels even when the visible icon or label is smaller, so a dense component pads its hit area instead of shrinking it.

## Pixels

A CSS pixel is a unit that stays the same size on screens of different pixel density, so 48px is the same on a high-density phone and a low-density monitor. Use `rem` for type and space, so a person's text size setting scales the layout too.

## Example

A list item that is 56px high at density 0. Its target stays 48px, so at -3 it pads its hit area:

| Density | Height | Target |
| :--- | :--- | :--- |
| 0 | 56px | 56px |
| -1 | 52px | 52px |
| -2 | 48px | 48px |
| -3 | 44px | 48px |

## Read more

- [Overview](overview.md), [Grids](grids.md), and [Spacing](spacing.md), the other pages of this section
- [Accessibility](../../accessibility.md), for target sizes
- [Density](https://m3.material.io/foundations/layout/grids-spacing/density) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- The token name for the density scale
- Which components scale, and which never do

## Open questions

None.
