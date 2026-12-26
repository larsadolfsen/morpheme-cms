# Cookie list block

What the cookie list block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `WebPageElement` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `CookieList` |

`CookieList` is Morpheme's choice. See [Deviations from schema.org](../../../data/schema-org-differences.md#deviations-from-schemaorg).

The `type` column of the block's row is `WebPageElement`. See [Rows](../../../data/documents-and-ids.md#rows).

## Example

```json
{
  "@type": "WebPageElement",
  "@id": "b8c4",
  "componentType": "CookieList"
}
```

## What it reads

- The site's [cookie list](../../../data/cookie-list.md), the `ItemList` with the `@id` `cookieList`: every cookie an installed app lists in its `cookies`, plus the ones you or a scanner added

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one

## What's missing

None.

## Open questions

None.
