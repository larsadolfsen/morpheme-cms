# Navigation rail

What a navigation rail's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- The rail is a `navigation` landmark with a name. The open destination has `aria-current`.
- Tab or the arrow keys move between destinations, and Enter follows a link.
- The site's menu is a `navigation` landmark, named by its `name`.
- In the modal rail, the focus starts on the first destination, stays in the rail, and goes back to the menu button when it closes. Escape closes it.
- When a level opens, the focus moves to its first destination, and the back arrow's name says where it leads, like "Back to Main menu".
- A destination that opens a level says so in its name, like "Dinner, with sub-pages".
- Labels stay whole at up to twice the text size.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every destination.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/navigation-rail/accessibility) of navigation rails in Material 3

## What's missing

None.

## Open questions

None.
