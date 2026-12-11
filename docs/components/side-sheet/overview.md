# Side sheet

A side sheet shows secondary content at the side of the screen, in one of two variants: standard or modal.

The sidebar, as JSON in the `data` column of its row:

```json
{
  "@type": "WPSideBar",
  "@id": "g5s3",
  "componentType": "StandardSideSheet",
  "hasPart": {
    "@id": "b4m9"
  }
}
```

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Standard side sheet](standard.md) | `StandardSideSheet` |
| [Modal side sheet](modal.md) | `ModalSideSheet` |

## Where Morpheme uses it

- On the site: the sidebar, a block beside the text of each page on a wide screen. On a narrow screen it follows the text
- In the editor: its panes and its notifications

## Fields

The sidebar is a `WPSideBar` global. Globals are described in [Content types](../../foundations/content-types.md#globals). Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WPSideBar` | The side sheet variant |
| `hasPart` | `WPSideBar` | The block it shows, by its `@id` |

## Markup

A standard side sheet is an `aside` element, so it's a `complementary` landmark. A modal side sheet is a `dialog`:

```html
<aside class="mo-side-sheet mo-is-standard" aria-labelledby="side-heading">…</aside>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A standard side sheet is a `complementary` landmark named by its heading
- A modal side sheet has the `dialog` role, named by its title. The focus moves into it when it opens and back when it closes
- Tab moves through its content. Space or Enter activates the focused element
- A theme must keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every element in a side sheet

## Deviations from Material 3

None.

## Read more

- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/side-sheets/overview), [Specs](https://m3.material.io/components/side-sheets/specs), [Guidelines](https://m3.material.io/components/side-sheets/guidelines), and [Accessibility](https://m3.material.io/components/side-sheets/accessibility) of side sheets in Material 3

## Notes

- The code stores the sidebar's block in the site's config as `config.side` (`src/SideColumn.tsx`), not as a `WPSideBar`
- The site's sidebar has no surface of its own today. It's a column beside the text
