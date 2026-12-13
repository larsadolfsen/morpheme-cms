# Toolbar

What a toolbar stores and reads: its names, values, and fields

## Names and values

The site's docked toolbar is a global. Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WebPageElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WebPageElement` | schema.org, [WebPageElement](https://schema.org/WebPageElement) |
| `@id` | Always `toolbar`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `DockedToolbar` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `hasPart` | The [Buttons](../button-group/data.md) blocks it shows, in order, each by reference, like `{ "@id": "b2k5" }` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

## Example

The toolbar, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "toolbar",
  "componentType": "DockedToolbar",
  "hasPart": [
    {
      "@id": "b2k5"
    }
  ]
}
```

## Fields

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WebPageElement` | The docked toolbar |
| `hasPart` | `WebPageElement` | Its buttons, from side to side along the bottom of a phone's screen |

- **Global:** it's the same on every page, as Material 3 advises for a docked toolbar's global actions. [Content types](../../foundations/content-types.md#globals) describes the globals
- **No bottom sheet:** the toolbar is docked on its own, at the bottom of the window

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
