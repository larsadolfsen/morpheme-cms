# Badge

A badge marks something in the editor with a count or a dot, like new updates

- Use a badge to mark an item with a count or a status
- Two variants: small, large
- A badge is not stored, and the editor draws it from its own data
- A screen reader reads a badge as text after the item's name

## Variants

There are two badge variants. Each marks an item, so the variant you use depends on whether the badge has a count.

| Variant |
| :--- |
| [Small badge](small.md) |
| [Large badge](large.md) |

## When to use a badge

1. Use a small badge, a dot, to say that something is new without a count
2. Use a large badge for a count, such as 3 new comments
3. Use a [snackbar](../snackbar/overview.md) for a message about something that just happened
4. Use text in the item when the status needs more than a count

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Container | A dot, or a rounded shape that fits the count |
| Label | The count, on a large badge |
| Text for screen readers | The same count or status, visually hidden |

## Example

A large badge with a count on a navigation item:

```html
<a class="mo-nav-rail__item" href="/editor/comments/">
  <svg aria-hidden="true">…</svg>
  <span class="mo-badge mo-badge--large" aria-hidden="true">3</span>
  Comments<span class="mo-visually-hidden">, 3 new</span>
</a>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/badges/overview), [Specs](https://m3.material.io/components/badges/specs), [Guidelines](https://m3.material.io/components/badges/guidelines), and [Accessibility](https://m3.material.io/components/badges/accessibility) of badges in Material 3

## What's missing

None.

## Open questions

None.
