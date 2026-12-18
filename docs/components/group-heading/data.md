# Group heading

What a group heading stores and reads: nothing of its own

## Entry

A group heading has no stored name or value. Whoever draws it supplies its text, so no row of the gateway's storage contract holds it. A block stores no heading either: on a page, the heading is the page's own Markdown text, written right above the block. See [Data model](../../develop/data-model.md).

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| None | None | None | None | A group heading reads no field |

## Example

An app that groups its items passes the group's name from its own text, like this:

```tsx
import GroupHeading from '@theme/ui/GroupHeading';

<GroupHeading id="connected">{t.connectedTitle}</GroupHeading>
```

The properties it takes:

| Property | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `children` | Text | Yes | The name of the group |
| `as` | `h2`, `h3` or `h4` | No | The heading level, `h2` without it |
| `id` | Text | No | An ID the group's list names with `aria-labelledby` |
| `className` | Text | No | An extra class, for the place of the heading |

## Fields

None.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
