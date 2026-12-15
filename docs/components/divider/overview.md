# Divider

A divider is a thin line between parts of a list, a navigation rail, or a card

- Use a divider to group related content with a thin line
- On the site, a `ListItem` with `divider` draws a line above its buttons
- The navigation rail draws dividers between its parts
- The editor uses dividers in lists, menus, and the footer

## When to use a divider

1. Use a divider when a line makes a group clearer than spacing alone
2. Use spacing when the groups are already clear without a line
3. Use a [card](../card/overview.md) when a group needs its own container
4. Never use a divider to carry meaning, because screen readers do not read it as content

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Line | A thin horizontal or vertical line |
| Inset | A line that does not run the full width, to separate related content |

## Example

An entry that draws a divider above its buttons:

```json
{
  "@type": "ListItem",
  "@id": "e1a7",
  "position": 1,
  "divider": true,
  "item": { "@type": "Thing", "name": "Pro", "potentialAction": [ { "@id": "a5t2", "name": "Buy Pro", "target": "/buy/pro/", "componentType": "FilledButton" } ] }
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/divider/overview), [Specs](https://m3.material.io/components/divider/specs), [Guidelines](https://m3.material.io/components/divider/guidelines), and [Accessibility](https://m3.material.io/components/divider/accessibility) of dividers in Material 3

## What's missing

None.

## Open questions

None.
