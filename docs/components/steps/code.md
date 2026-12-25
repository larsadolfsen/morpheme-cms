# Steps

The markup, classes, and tokens of steps, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-block-steps` |
| Variant classes | None |
| Tokens | None of its own: `--mo-comp-list-list-item-*` and `--mo-comp-divider-*` |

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

## Tokens

Steps have no tokens of their own. If you make a theme, fill the tokens of the parts they use:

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

## Use a steps in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the block's entries in order. Each step's number is its `position`. See [Data](data.md)
2. Render an `ol` with `mo-block-steps`
3. Render each entry as an `li` with `mo-block-steps__step`, a hidden number, and a heading and text
4. Keep the heading level that fits the page

## Use a steps in a theme

A theme changes a steps by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the parts steps are built from, because it has no tokens of its own
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-list-list-item-container-color: var(--mo-sys-color-surface-container-low);
}
```

## Build a block on steps

A new block can reuse the steps' classes, so every theme styles it. A recipe method block shows the steps of a recipe.

1. Create the app's block folder, `src/apps/recipes/blocks/method/`
2. Store the block as an `ItemList` whose entries are `HowToStep` items:

```json
{
  "@type": "ItemList",
  "@id": "m1e4",
  "componentType": "Steps",
  "itemListOrder": "https://schema.org/ItemListOrderAscending",
  "itemListElement": [
    { "@type": "ListItem", "@id": "e9s1", "position": 1, "item": { "@type": "HowToStep", "name": "Boil", "description": "Boil the pasta for ten minutes." } }
  ]
}
```

3. Render each step with the steps' classes, and a class of the block's own for anything extra:

```html
<ol class="mo-block-steps mo-block-method">
  <li class="mo-block-steps__step">
    <span aria-hidden="true" class="mo-block-steps__step-number">1</span>
    <div class="mo-block-steps__step-body">
      <h3 class="mo-block-steps__step-title">Boil</h3>
      <p class="mo-block-steps__step-text">Boil the pasta for ten minutes.</p>
    </div>
  </li>
</ol>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token

## What's missing

None.

## Open questions

None.
