# Side sheet

A side sheet holds extra content at the side of the screen, like the sidebar beside a page's text

- Two variants: standard, modal
- On the site: the sidebar beside the text on a wide screen, stored once as the `sidebar` global
- In the editor: panes and notifications

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WPSideBar` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WPSideBar` | schema.org, [WPSideBar](https://schema.org/WPSideBar) |
| `@id` | Always `sidebar`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `StandardSideSheet` or `ModalSideSheet` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `hasPart` | One block, by reference: `{ "@id": "b4m9" }` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-side-sheet` |
| Variant classes | Standard side sheet: `mo-is-standard`<br>Modal side sheet: `mo-is-modal` |
| Tokens | `--mo-comp-sheet-side-*` |

## Example

The sidebar, as JSON in the `data` column of its row:

```json
{
  "@type": "WPSideBar",
  "@id": "sidebar",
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

- **Site:** A standard side sheet shows the sidebar, a block beside the text of each page on a wide screen. On a narrow screen, the block follows the text.
- **Editor:** Side sheets hold the editor's panes and its notifications.

## Fields

The sidebar is a `WPSideBar` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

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

- A standard side sheet is a `complementary` landmark named by its heading.
- A modal side sheet has the `dialog` role, named by its title. The focus moves into it when it opens and back when it closes.
- Tab moves through its content. Space or Enter activates the focused element.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every element in a side sheet.

## Deviations from Material 3

None.

## Read more

- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/side-sheets/overview), [Specs](https://m3.material.io/components/side-sheets/specs), [Guidelines](https://m3.material.io/components/side-sheets/guidelines), and [Accessibility](https://m3.material.io/components/side-sheets/accessibility) of side sheets in Material 3

## What's missing

- The variant pages have no stored data: the JSON that the editor saves for each variant.

## Open questions

None.
