# Site title block

The Site title block shows the site's logo, name, and subtitle, linked to the home page

- Inserted as **Site title** in the header
- A switch each for the logo, the name, and the subtitle
- It reads the site's own details, so you write them once
- It goes in an app bar's left or center area
- It never changes into another block

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Special. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Site title** |
| Component | The headline and subtitle of an [app bar](../../../components/app-bar/overview.md) |
| `componentType` | `SiteTitle` |
| Dynamic | No. It always reads the site |

## What it shows

| Part | Switch | Read from |
| :--- | :--- | :--- |
| Logo | `showLogo` | The business's `logo` |
| Name | `showName` | The site's `name` |
| Subtitle | `showSubtitle` | The site's `alternativeHeadline` |

- **Empty parts:** a part the site has no value for is left out
- **Size:** the name and subtitle take the app bar variant's text styles, so they're larger in a large flexible app bar

## Example

A site title with its logo and name, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "t1w4",
  "componentType": "SiteTitle",
  "showSubtitle": false
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [App bar](../../../components/app-bar/overview.md#blocks), for where the block goes

## What's missing

None.

## Open questions

None.
