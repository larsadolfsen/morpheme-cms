# Button group

The markup, classes, and tokens of a button group, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-button-group`, with `mo-button` on each button |
| Variant classes | Standard button group: `mo-button-group--standard`<br>Connected button group: `mo-button-group--connected` |
| Tokens | `--mo-comp-button-group-standard-*`, `--mo-comp-button-group-connected-*` |

## Markup

The group is a `div` with the `group` role, named by the heading right above the block. Each button is an `a`, or a `button` when it opens a promotion or copies a text, as a [button](../button/code.md#markup) does:

```html
<h2 id="next-steps">Next steps</h2>
<div role="group" aria-labelledby="next-steps" class="mo-button-group mo-button-group--standard">
  <a class="mo-button mo-button--tonal" href="/get-started/">Get started</a>
  <a class="mo-button mo-button--tonal" href="/pricing/">Pricing</a>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a button group in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the block's `componentType` and each entry's `name`, `url`, `copyText`, `icon`, and `componentType`. See [Data](data.md)
2. Render a `div` with the `group` role and `aria-labelledby` set to the heading right above the block
3. Add `mo-button-group` and the variant class that matches `componentType`
4. Render each entry as a [button](../button/code.md) or an [icon button](../icon-button/code.md)

## Use a button group in a theme

A theme changes a button group by setting the tokens of a variant. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the variant, from its page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-button-group-standard-small-between-space: 1rem;
}
```

## Build a block on the button group

A new block can reuse the button group's classes, so every theme styles it. A next steps block shows a heading with the group right under it.

1. Create the app's block folder, `src/apps/guides/blocks/next-steps/`
2. Store the block as an `ItemList` of buttons. Each entry is one button:

```json
{
  "@type": "ItemList",
  "@id": "n2s7",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    { "@type": "ListItem", "@id": "e1a7", "position": 1, "componentType": "FilledButton", "item": { "@type": "Thing", "name": "Get started", "url": "/get-started/" } },
    { "@type": "ListItem", "@id": "e2c4", "position": 2, "componentType": "OutlinedButton", "item": { "@type": "Thing", "name": "Pricing", "url": "/pricing/" } }
  ]
}
```

3. Render the group with the button group's classes, and a class of the block's own for anything extra:

```html
<h2 id="next-steps">Next steps</h2>
<div role="group" aria-labelledby="next-steps" class="mo-button-group mo-button-group--standard mo-block-next-steps">
  <a class="mo-button mo-button--filled" href="/get-started/">Get started</a>
  <a class="mo-button mo-button--outlined" href="/pricing/">Pricing</a>
</div>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Apps](../../apps/overview.md), for what an app adds and how its code runs
- [Themes](../../develop/themes.md), for how a theme sets tokens
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/button-groups/specs) of button groups in Material 3

## What's missing

- The file names inside an app's `blocks/<type>/` folder, and how a block declares the layouts it may go on
- Which `componentType` an app's own block stores, when it isn't one of the components in [Blocks](../../develop/blocks.md#components)

## Open questions

None.
