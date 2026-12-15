# Footer

The footer closes every page with the business's name, how to reach it, the site's practical links, and the cookie and color settings

- Use the footer for what every page ends with: who the business is, how to reach it, and practical links
- The site has one footer, stored once as the `footer` global, with its links in `hasPart`
- The footer reads the business's name and contact details from the `organization` row
- The footer uses only Material 3 parts and their tokens

## When to use a footer

1. Use the footer for what every page ends with
2. Use a [list](../list/overview.md) block for links that belong to one page
3. Use a [banner](../banner/overview.md) for a notice that every page should show for a while
4. Use a [navigation rail](../navigation-rail/overview.md) or the main menu for the pages people move between

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | A surface container with extra-large top corners |
| Name | `name` on `organization` | The business's name, as a headline |
| Description | `description` | A short text under the name |
| Contact list | `address`, `telephone`, `email` on `organization` | A list with leading icons |
| Link column | `hasPart` | A heading from `name` and its links from `hasPart` |
| Cookie settings | None | A text button, shown only when the cookie banner has something to ask |
| Color scheme | None | A connected button group: Light, Auto, and Dark |

## Example

The footer, as JSON in the `data` column of its row:

```json
{
  "@type": "WPFooter",
  "@id": "footer",
  "description": "Coffee and lunch by the old harbor since 1998.",
  "hasPart": [
    { "@type": "SiteNavigationElement", "@id": "g3f9", "name": "Practical information", "hasPart": [
      { "@type": "SiteNavigationElement", "@id": "n6d1", "name": "Delivery", "url": "/delivery/" }
    ] }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals
- [List](../list/overview.md) and [Button group](../button-group/overview.md), for the parts the footer is built from
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named

## What's missing

None.

## Open questions

None.
