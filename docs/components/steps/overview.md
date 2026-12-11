# Steps

Steps show items as numbered steps along a line, drawn from an `ItemList` block with `view: steps` whose items are `ListItem`s in ascending order.

```block
"@type": ItemList
view: steps
name: Get started
itemListOrder: https://schema.org/ItemListOrderAscending
itemListElement:
  - "@type": ListItem
    position: 1
    name: Install
    description: Run the installer and open the editor.
  - "@type": ListItem
    position: 2
    name: Write
    description: Add a page and write its first block.
  - "@type": ListItem
    position: 3
    name: Publish
    description: Publish the site from the editor.
```

## Not a Material 3 component

Material 3 has no Steps component. The components index on m3.material.io lists none, and steps are built from the Material 3 parts a list of steps uses: Lists and Divider.

- Lists give the step's text and spacing, and the leading avatar that holds the number. Lists are continuous, vertical indexes of text and images, and a list of steps is the same kind of index.
- Divider is the line that joins one number to the next. Using it for this is inferred: Material 3 doesn't say a divider joins numbers.

Mapping a part's value onto steps is Morpheme's choice, and the pages say "inferred" where they do it. See [Specs](specs.md#tokens). See also [Collections](../../develop/collections.md#views).

## Behavior

Steps are an HTML `<ol>`. The `position` of a `ListItem` is the step's number, and the block draws the number from the step's place in the list. Steps take measurements, colors and states from the Material 3 parts, and take behavior from the `<ol>` (Morpheme's choice):

- The order of `itemListElement` is the order of the steps.
- The keyboard follows native elements: steps have no tab stop, and there is no arrow-key navigation.
- A step is not selectable and has no stored state.

## When to use it

These are Morpheme's guidelines, not Material 3's:

- Use steps when the order of the items matters, such as how to install a product.
- Use a [list](../list/overview.md) when the order doesn't matter.

## Which views draw it

| `view` | Component |
| :--- | :--- |
| `steps` | Steps |

The other views of an `ItemList` draw other components, so a list of items can change its look without changing its data. See [Collections](../../develop/collections.md#views).

## What it reads

| Source | Drawn as |
| :--- | :--- |
| `ItemList` `name` | not drawn |
| `ItemList` `url` | not drawn |
| item `name` | the step's heading, the stored `title` |
| item `description` | the step's text, the stored `text` |
| item `url` | not drawn |

The `icon` and `image` of an item are kept and not drawn. See [Collections](../../develop/collections.md#items).

## HTML

The stored data above is drawn as an ordered list. The number is drawn in the markup, hidden from screen readers, because the list's own numbering is not used (`theme/blocks/steps/StepList.tsx`):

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

The `h3` is one level below the heading of the block (Morpheme's choice).

## Tokens

Steps have no tokens of their own. A theme overrides the tokens of the parts it uses. The mapping is inferred, and [Specs](specs.md#tokens) says where each value comes from.

```css
:root {
  --mo-list-list-item-leading-avatar-color: var(--mo-color-primary-container);
  --mo-list-list-item-leading-avatar-label-color: var(--mo-color-on-primary-container);
  --mo-list-list-item-leading-avatar-size: 40px;
  --mo-list-list-item-between-space: var(--mo-measurement-space150);
  --mo-list-list-item-label-text-color: var(--mo-color-on-surface);
  --mo-list-list-item-supporting-text-color: var(--mo-color-on-surface-variant);
  --mo-divider-color: var(--mo-color-outline-variant);
  --mo-divider-thickness: 1px;
}
```

## Read more

- [Specs](specs.md): anatomy, fields, states, measurements and tokens.
- [Guidelines](guidelines.md): what to put in steps and how they adapt.
- [Accessibility](accessibility.md): what the base theme guarantees and what a theme must keep.
- [Collections](../../develop/collections.md#views): the views of an `ItemList`, and its items.
- [Design tokens](../../foundations/design-tokens.md): how `--mo-` names are made.
- [Lists](https://m3.material.io/components/lists) in Material Design 3: the step's text, spacing and the leading avatar that holds the number.
- [Divider](https://m3.material.io/components/divider) in Material Design 3: the line that joins one number to the next.

## Notes

- The code stores a step as `title` and `text`, in the order of the list, and draws the number from the step's place (`src/standard/steps/index.tsx:21-29`, `theme/blocks/steps/StepList.tsx:12`). The documented `ListItem` `position` and `itemListOrder` are not stored.
- The code has no `url` on a step, so the block draws no link in a step (`theme/blocks/steps/StepList.tsx:6-20`).
