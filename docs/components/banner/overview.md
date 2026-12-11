# Banner

A banner shows a short notice at the top of every page until its time is over, like opening hours on a holiday.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `SpecialAnnouncement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `SpecialAnnouncement` | schema.org, [SpecialAnnouncement](https://schema.org/SpecialAnnouncement) |
| `@id` | A short ID from the editor, like `g1h2`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `description` | The notice, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `expires` | An ISO 8601 date and time, like `2026-12-25T00:00:00+01:00` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-banner` |

## Example

The notice, as JSON in the `data` column of its row:

```json
{
  "@type": "SpecialAnnouncement",
  "@id": "g4n2",
  "description": "We're closed on 24 December.",
  "expires": "2026-12-25T00:00:00+01:00"
}
```

## Where Morpheme uses it

- **Site:** The banner shows the notice at the top of every page until its `expires` time.
- **Editor:** You edit the notice under Globals › Notice.

## Fields

The notice is a `SpecialAnnouncement` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `description` | `SpecialAnnouncement` | The text |
| `expires` | `SpecialAnnouncement` | When the banner stops showing, as an ISO 8601 date and time. Without it, the banner shows until it's turned off |

## Markup

The banner is a `section` named "Notice":

```html
<section class="mo-banner" aria-label="Notice">
  <span class="mo-icon" aria-hidden="true">info</span>
  <p class="mo-banner__text">We're closed on 24 December.</p>
</section>
```

The banner is built from Material 3 parts: a surface in the secondary container color, its text in on-secondary-container, body-medium type, and an icon.

## Accessibility

- The banner is a `region` landmark named "Notice". It's never a live region, because it doesn't change while the page is open.
- The base theme meets WCAG 2.2 AA contrast for the banner's text on its container. If you make a theme, keep that contrast.
- A banner past its `expires` time isn't written to the page at all.

## Deviations from Material 3

None.

## Read more

- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named

## Notes

- Material 3 has no banner. Material 2 had one, under the same name. The owner approved Banner as Morpheme's own name on 2026-12-11. It's built only from Material 3 parts and their tokens.
- The code has the notice as a block a writer puts in a page, with the time in `until` (`src/standard/notice/`), and draws it with an accent along its left edge (`theme/blocks/notice/View.tsx`). The [decisions](../../foundations/decisions.md) move it to Globals.
