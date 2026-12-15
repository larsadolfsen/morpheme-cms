# Side sheet

A side sheet holds extra content at the side of the screen, like the sidebar beside a page's text

- Use a side sheet for content that belongs beside the main content
- Two variants: standard, modal
- On the site, the sidebar is a standard side sheet, stored once as the `sidebar` global
- On a narrow screen, the sidebar follows the text
- The sidebar shows only on a template with `sidebar: true`, and the editor changes it at every window size

## Variants

There are two side sheet variants. The variant you use depends on whether the page behind stays usable.

| Variant | `componentType` |
| :--- | :--- |
| [Standard side sheet](standard.md) | `StandardSideSheet` |
| [Modal side sheet](modal.md) | `ModalSideSheet` |

## When to use a side sheet

1. Use a standard side sheet for content that stays beside the page, such as opening hours
2. Use a modal side sheet for content that needs attention and blocks the page, such as notifications
3. Use a [bottom sheet](../bottom-sheet/overview.md) for the same job on a phone
4. Use a [dialog](../dialog/overview.md) for a decision

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `componentType` | The surface at the side of the screen |
| Content | `hasPart` | The blocks the side sheet shows, in order |
| Heading | The first block's own heading | The name of the side sheet |

## Example

The sidebar, as JSON in the `data` column of its row:

```json
{
  "@type": "WPSideBar",
  "@id": "sidebar",
  "componentType": "StandardSideSheet",
  "hasPart": [{ "@id": "b4m9" }, { "@id": "b5k2" }]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals
- [Overview](https://m3.material.io/components/side-sheets/overview), [Specs](https://m3.material.io/components/side-sheets/specs), [Guidelines](https://m3.material.io/components/side-sheets/guidelines), and [Accessibility](https://m3.material.io/components/side-sheets/accessibility) of side sheets in Material 3

## What's missing

- A divider as a block of its own, so an editor can place one between two blocks. Today a [divider](../divider/overview.md) is only a setting on an entry.

## Open questions

None.
