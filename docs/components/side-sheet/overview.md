# Side sheet

A side sheet holds extra content at the side of the screen, like the supporting pane beside a page's text

- Use a side sheet for content that belongs beside the main content
- Two variants: standard, modal
- On the site, the supporting pane is a standard side sheet, stored once as the `supportingPane` global
- On a narrow screen, the supporting pane follows the text
- The supporting pane shows only on a layout with `supportingPane: true`, and the editor changes it at every breakpoint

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
| Content | `text` | The text and blocks the side sheet shows, like a page |
| Heading | A heading in `text` | The name of the side sheet |

## Example

The supporting pane, as JSON in the `data` column of its row:

```json
{
  "@type": "WPSideBar",
  "@id": "supportingPane",
  "componentType": "StandardSideSheet",
  "text": "## Opening hours\n\n::block{#b4m9}"
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../develop/content-types.md#globals), for the globals
- [Overview](https://m3.material.io/components/side-sheets/overview), [Specs](https://m3.material.io/components/side-sheets/specs), [Guidelines](https://m3.material.io/components/side-sheets/guidelines), and [Accessibility](https://m3.material.io/components/side-sheets/accessibility) of side sheets in Material 3

## What's missing

- A divider as a block of its own, so an editor can place one between two blocks. Today a [divider](../divider/overview.md) is only a setting on an entry.

## Open questions

None.
