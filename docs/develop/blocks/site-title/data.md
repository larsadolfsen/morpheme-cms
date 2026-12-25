# Site title block

What the Site title block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `WebPageElement` |
| `@id` | ID | Yes | A short ID from the editor, like `t1w4`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `SiteTitle` |
| `showLogo` | Boolean | No | `false` leaves out the logo. Without it, `true` |
| `showName` | Boolean | No | `false` leaves out the name. Without it, `true` |
| `showSubtitle` | Boolean | No | `false` leaves out the subtitle. Without it, `true` |

`SiteTitle`, `showLogo`, `showName`, and `showSubtitle` are Morpheme's choice. See [Deviations from schema.org](../../../data/schema-org-differences.md#deviations-from-schemaorg).

The `type` column of the block's row is `WebPageElement`. See [Rows](../../../data/documents-and-ids.md#rows).

## Example

```json
{
  "@type": "WebPageElement",
  "@id": "t1w4",
  "componentType": "SiteTitle",
  "showSubtitle": false
}
```

## What it reads

- `name` and `alternativeHeadline` of the [site](../../../data/globals.md#the-site-and-the-business), a `WebSite`
- `logo` of the business, an `Organization`

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [alternativeHeadline](https://schema.org/alternativeHeadline) on schema.org, for the subtitle

## What's missing

None.

## Open questions

None.
