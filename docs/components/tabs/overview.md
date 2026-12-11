# Tabs

Tabs organize content across different screens and views.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `SiteNavigationElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `SiteNavigationElement` | schema.org, [SiteNavigationElement](https://schema.org/SiteNavigationElement) |
| `@id` | A short ID from the editor, like `g1h2`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `PrimaryTabs` or `SecondaryTabs` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `name` | The menu's name, like `Mobile menu`. On an item: its label | schema.org, [Thing](https://schema.org/Thing) |
| `url` | On an item: a path, like `/book/` | schema.org, [Thing](https://schema.org/Thing) |
| `hasPart` | The items, in order | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-tabs` |
| Variant classes | Primary tabs: `mo-is-primary`<br>Secondary tabs: `mo-is-secondary` |
| Tokens | `--mo-comp-primary-navigation-tab-*`, `--mo-comp-secondary-navigation-tab-*` |

## Example

The mobile menu, as JSON in the `data` column of its row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "g2t3",
  "name": "Mobile menu",
  "componentType": "PrimaryTabs",
  "hasPart": [
    {
      "@type": "SiteNavigationElement",
      "@id": "n4m2",
      "name": "Menu",
      "url": "/menu/"
    },
    {
      "@type": "SiteNavigationElement",
      "@id": "n5b8",
      "name": "Book",
      "url": "/book/"
    }
  ]
}
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/tabs/overview):

- Use tabs to group content into helpful categories.
- Place tabs next to each other as peers.
- Tabs can scroll sideways, so a UI can have as many tabs as it needs.

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Primary tabs](primary.md) | `PrimaryTabs` |
| [Secondary tabs](secondary.md) | `SecondaryTabs` |

## Where Morpheme uses it

- **Site:** Tabs show the mobile menu, a row of links under the header on a phone and a tablet. The row scrolls sideways when the links don't fit, and the open page's tab is chosen and scrolled into view.
- **Editor:** Tabs switch between the views of a screen.

## Fields

The mobile menu is a `SiteNavigationElement` global, like the [main menu](../navigation-drawer/overview.md#fields):

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | The mobile menu | The tabs variant |
| `name` | An item | The tab's label |
| `url` | An item | The page the tab opens |

## Markup

Tabs that open pages are links in a `nav`, with the open page marked by `aria-current`. Tabs that switch views on one screen use the `tablist` and `tab` roles:

```html
<div role="tablist" aria-label="Media">
  <button type="button" role="tab" aria-selected="true" aria-controls="images">Images</button>
</div>
<div id="images" role="tabpanel">…</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- Link tabs are a `navigation` landmark named by the menu's `name`. Tab moves between them, and Enter follows one.
- View tabs use the `tablist`, `tab`, and `tabpanel` roles. The arrow keys move between tabs, and Space or Enter chooses one.
- Tabs that scroll sideways keep each label whole, so a larger text size never cuts a label.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every tab.

## Deviations from Material 3

None.

## Read more

- [Navigation drawer](../navigation-drawer/overview.md#fields), for the menus' data
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/tabs/overview), [Specs](https://m3.material.io/components/tabs/specs), [Guidelines](https://m3.material.io/components/tabs/guidelines), and [Accessibility](https://m3.material.io/components/tabs/accessibility) of tabs in Material 3

## Notes

- The code stores the mobile menu as `mobileNav` in the site's settings (`site/site.ts`), not as a `SiteNavigationElement`, and has no `componentType` for it.
- The code draws the mobile menu with `mo-tabs__tab` links in a scrolling row (`theme/components/MobileNav.astro`, `theme/ui/Tabs.tsx`).

## Open questions

These aren't decided yet:

- Whether the mobile menu needs `componentType` at all, because only tabs show it.
