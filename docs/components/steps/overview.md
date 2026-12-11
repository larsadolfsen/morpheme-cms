# Steps

Steps show each entry of an `ItemList` as a numbered step of a process, in order.

A `Steps` block with 3 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "Steps",
  "itemListOrder": "https://schema.org/ItemListOrderAscending",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "HowToStep",
        "name": "Install",
        "description": "Run the installer and open the editor."
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "HowToStep",
        "name": "Write",
        "description": "Add a page and write its first block."
      }
    },
    {
      "@type": "ListItem",
      "position": 3,
      "item": {
        "@type": "HowToStep",
        "name": "Publish",
        "description": "Publish the site from the editor."
      }
    }
  ]
}
```

## Variants

| Variant | `componentType` |
| :--- | :--- |
| Steps | `Steps` |

## Add a steps block

In the editor, open the insert menu and choose **Steps**.

Code and AI add one by saving a block with `componentType` set to `Steps`. See [Saving](../../develop/data.md#saving).

## Markup

Steps are an `ol`. The number is drawn in the markup and hidden from screen readers, because the list's own numbering isn't used:

```html
<ol class="mo-block-steps">
  <li class="mo-block-steps__step">
    <span aria-hidden="true" class="mo-block-steps__step-number">1</span>
    <div class="mo-block-steps__step-body">
      <h3 class="mo-block-steps__step-title">Install</h3>
      <p class="mo-block-steps__step-text">Run the installer and open the editor.</p>
    </div>
  </li>
  <li class="mo-block-steps__step">
    <span aria-hidden="true" class="mo-block-steps__step-number">2</span>
    <div class="mo-block-steps__step-body">
      <h3 class="mo-block-steps__step-title">Write</h3>
      <p class="mo-block-steps__step-text">Add a page and write its first block.</p>
    </div>
  </li>
  <li class="mo-block-steps__step">
    <span aria-hidden="true" class="mo-block-steps__step-number">3</span>
    <div class="mo-block-steps__step-body">
      <h3 class="mo-block-steps__step-title">Publish</h3>
      <p class="mo-block-steps__step-text">Publish the site from the editor.</p>
    </div>
  </li>
</ol>
```

The `h3` is one level below the heading right above the block.

## Fields

Steps read the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `position` | `ListItem` | The step's number |
| `name` | `item` | The step's heading |
| `description` | `item` | The step's text |

Steps keep every other field and don't show it, the `item`'s `url` included. `itemListOrder` is `https://schema.org/ItemListOrderAscending`, because the order is a sequence.

Steps run in one ordered list and don't use `columnSpan`. They keep the value. See [Grid](../../foundations/layout.md#grid).

## Tokens

Steps have no tokens of their own. A theme fills the tokens of the parts they use:

```css
:root {
  --mo-comp-list-list-item-leading-avatar-color: var(--mo-sys-color-primary-container);
  --mo-comp-list-list-item-leading-avatar-label-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-list-list-item-leading-avatar-size: 40px;
  --mo-comp-list-list-item-between-space: var(--mo-sys-measurement-space150);
  --mo-comp-list-list-item-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-list-list-item-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-divider-color: var(--mo-sys-color-outline-variant);
  --mo-comp-divider-thickness: 1px;
}
```

## Accessibility

- Steps are a native `ol`, so a screen reader announces the number of steps and each step's place
- Steps have no tab stop and no arrow-key handling, and a step isn't selectable
- A theme must keep the heading level and the contrast of the text and the number

## Deviations from Material 3

Material 3 has no steps component. Morpheme builds steps from Lists, for the text and the leading avatar that holds the number, and Divider, for the line that joins one number to the next. The owner approved the name `Steps` on 2026-12-11.

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `HowToStep`
- [List](../list/overview.md), for entries whose order doesn't matter
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Lists](https://m3.material.io/components/lists) and [Divider](https://m3.material.io/components/divider) in Material 3, the parts steps are built from

## Notes

- The code stores a step as `title` and `text`, in the order of the list, and draws the number from the step's place (`src/standard/steps/index.tsx:21-29`, `theme/blocks/steps/StepList.tsx:12`). `position` and `itemListOrder` aren't stored
- The code has no `url` on a step (`theme/blocks/steps/StepList.tsx:6-20`)
- `--mo-sys-measurement-space150` isn't in the code
- Steps don't use `columnSpan` yet. The owner wants steps to sit on the grid too, for example side by side on wide screens, which needs a redesign of the component first
