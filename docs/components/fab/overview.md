# FAB

A FAB is the editor's floating button for the main action on a screen, like making something new

- Use a FAB for the one action a screen is mostly about
- Three sizes: FAB, medium, large
- A FAB has an icon and no label, so it always has a name
- A theme can use the extended FAB instead, because its action needs a label

## Variants

There are three FAB sizes. Each reads the same data, so the size you use depends on how much the action should stand out.

| Variant |
| :--- |
| [FAB](fab.md) |
| [Medium FAB](medium.md) |
| [Large FAB](large.md) |

Each size takes one of six color sets: primary, secondary, tertiary, or their containers. The tonal primary container is the default.

## When to use a FAB

1. Use a FAB for the main action of a screen, such as making a page
2. Use an [extended FAB](../extended-fab/overview.md) when the action needs a label
3. Use a [FAB menu](../fab-menu/overview.md) when the action has several related choices
4. Use a [button](../button/overview.md) for any other action

## Anatomy

A FAB has a container and an icon. Its name is not drawn, but it is always there.

| Part | Shown as |
| :--- | :--- |
| Container | The FAB's surface, in one of the six color sets |
| Icon | A Material Symbols icon, 24 pixels at the base size |
| Name | `aria-label`, and the text of the tooltip |

## Example

A FAB that makes a new page:

```html
<button type="button" class="mo-fab mo-fab--primary-container" aria-label="New page">
  <svg aria-hidden="true">…</svg>
</button>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/floating-action-button/overview), [Specs](https://m3.material.io/components/floating-action-button/specs), [Guidelines](https://m3.material.io/components/floating-action-button/guidelines), and [Accessibility](https://m3.material.io/components/floating-action-button/accessibility) of FABs in Material 3

## What's missing

None.

## Open questions

None.
