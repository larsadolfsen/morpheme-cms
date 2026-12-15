# Footer

The footer closes every page with the business's name, how to reach it, the site's practical links, and the cookie and color settings

- Use the footer for what every page ends with: who the business is, how to reach it, and practical links
- The site has one footer, stored once as the `footer` global, with its content in `text`, like a page
- The footer reads the business's name and contact details from the `organization` row
- The footer uses only Material 3 parts and their tokens

## When to use a footer

1. Use the footer for what every page ends with
2. Use a [list](../list/overview.md) block for links that belong to one page
3. Use a [banner](../banner/overview.md) for a notice that every page should show for a while
4. Use a [navigation rail](../navigation-rail/overview.md) or the main menu for the pages people move between
5. Use a button group of icon buttons for social links, with `source` set to `site:sameAs`, so the links follow the profiles stored on the business. Each button's name is the network's, like "Follow on LinkedIn". Material Symbols has no brand logos, so an icon set from the Appstore, like a brand icon set, gives each network its logo, and without one the button shows the `public` icon. See [Sources that read the page or the site](../../develop/blocks.md#sources-that-read-the-page-or-the-site)

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | A surface container with extra-large top corners |
| Name | `name` on `organization` | The business's name, as a headline |
| Text | `text` | A short text under the name |
| Contact list | `address`, `telephone`, `email` on `organization` | A list with leading icons |
| Link column | `text` | A heading, with a list block of links right below it |
| Cookie settings | None | A text button, shown only when the cookie banner has something to ask |
| Color scheme | None | A connected button group: Light, Auto, and Dark |

## Example

The footer, as JSON in the `data` column of its row:

```json
{
  "@type": "WPFooter",
  "@id": "footer",
  "text": "Coffee and lunch by the old harbor since 1998.\n\n## Practical information\n\n::block{#g3f9}"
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
