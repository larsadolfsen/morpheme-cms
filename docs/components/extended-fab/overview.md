# Extended FAB

An extended FAB is a floating button with an icon and a label, like an app's booking button

- Use an extended FAB for the main action of a page when the action needs a label
- Three sizes: small, medium, large
- It moves out of sight while the page scrolls down, and comes back while it scrolls up
- With two to six actions, the site shows a FAB menu instead

## Variants

There are three extended FAB sizes. Each reads the same data, so the size you use depends on how much the action should stand out.

| Variant | `componentType` |
| :--- | :--- |
| [Small extended FAB](small.md) | `SmallExtendedFab` |
| [Medium extended FAB](medium.md) | `MediumExtendedFab` |
| [Large extended FAB](large.md) | `LargeExtendedFab` |

Each size takes one of six color sets, like the [FAB](../fab/overview.md).

## When to use an extended FAB

1. Use an extended FAB for the main action of the site, such as booking an appointment
2. Use a [FAB](../fab/overview.md) when an icon alone says what the action does
3. Use a [FAB menu](../fab-menu/overview.md) when the action has two to six related choices
4. Use a [button](../button/overview.md) for any other action

## Anatomy

An extended FAB has a container, an icon, and a label.

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `componentType` | The extended FAB's surface and size |
| Icon | `icon` on the action | A Material Symbols icon |
| Label | `name` on the action | The text beside the icon. It is also the accessible name |
| Target | `target` on the action | The address or the promotion it opens |

## Example

An action button on every page, with one action:

```json
{
  "@type": "WebPageElement",
  "@id": "b2k8",
  "componentType": "SmallExtendedFab",
  "isPartOf": { "@id": "site" },
  "potentialAction": [
    { "@id": "a9f3", "name": "Book an appointment", "target": "/book/", "icon": "calendar_today" }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/extended-fab/overview), [Specs](https://m3.material.io/components/extended-fab/specs), [Guidelines](https://m3.material.io/components/extended-fab/guidelines), and [Accessibility](https://m3.material.io/components/extended-fab/accessibility) of extended FABs in Material 3

## What's missing

None.

## Open questions

None.
