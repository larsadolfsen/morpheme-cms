# Tabs

Tabs organize content across views at the same level, in one of two variants: primary or secondary.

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

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Primary tabs](primary.md) | `PrimaryTabs` |
| [Secondary tabs](secondary.md) | `SecondaryTabs` |

## Where Morpheme uses it

- On the site: the mobile menu, a row of links under the header on a phone and a tablet. It scrolls sideways when the links don't fit, and the open page's tab is chosen and scrolled into view
- In the editor: the views of a screen, like the parts of a page's settings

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

- Link tabs are a `navigation` landmark named by the menu's `name`. Tab moves between them, and Enter follows one
- View tabs use the `tablist`, `tab`, and `tabpanel` roles. The arrow keys move between tabs, and Space or Enter chooses one
- Tabs that scroll sideways keep each label whole, so a larger text size never cuts a label
- A theme must keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every tab

## Deviations from Material 3

None.

## Read more

- [Navigation drawer](../navigation-drawer/overview.md#fields), for the menus' data
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/tabs/overview), [Specs](https://m3.material.io/components/tabs/specs), [Guidelines](https://m3.material.io/components/tabs/guidelines), and [Accessibility](https://m3.material.io/components/tabs/accessibility) of tabs in Material 3

## Notes

- The code stores the mobile menu as `mobileNav` in the site's settings (`site/site.ts`), not as a `SiteNavigationElement`, and has no `componentType` for it
- The code draws the mobile menu with `mo-tabs__tab` links in a scrolling row (`theme/components/MobileNav.astro`, `theme/ui/Tabs.tsx`)
