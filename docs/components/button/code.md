# Button

The markup, classes, and tokens of a button, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-button` |
| Variant classes | Elevated button: `mo-button--elevated`<br>Filled button: `mo-button--filled`<br>Tonal button: `mo-button--tonal`<br>Outlined button: `mo-button--outlined`<br>Text button: `mo-button--text` |
| Tokens | `--mo-comp-button-elevated-*`, `--mo-comp-button-filled-*`, `--mo-comp-button-tonal-*`, `--mo-comp-button-outlined-*`, `--mo-comp-button-text-*` |

## Markup

A button whose `target` is an address is an `a` element. A button that does something on the page, like a cookie banner's answer, is a `button` element:

```html
<a class="mo-button mo-button--filled" href="/buy/pro/">Buy Pro</a>
<button type="button" class="mo-button mo-button--outlined">No, thanks</button>
```

A button whose `target` is a [promotion](../../data/globals.md#morphemes-promotions), like `#g1h2`, is a `button` element that opens it, with no script of yours. A `target` that is a block on the page, like `#b4m9`, is still a link:

```html
<button type="button" class="mo-button mo-button--filled" command="show-modal" commandfor="g1h2">Get 10% off</button>
```

The button component, `Button` from `@theme/ui/Button`, draws the right one from the `target`. Morpheme looks up what the `@id` is when it makes the page.

A button with a `copyText` is a `button` element too. Morpheme copies the text and shows the message, so your block needs no script. When the browser refuses to copy, the message says so.

Each variant page has the full markup and the tokens a theme fills.

## Use a button in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the action's `name`, `target`, `copyText`, and `componentType` from the entry. See [Data](data.md)
2. Draw it with `Button` from `@theme/ui/Button`, which makes it a link or a `button` element, as [Markup](#markup) shows
3. Give it the variant that matches `componentType`

## Use a button in a theme

A theme changes a button by setting the tokens of a variant. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the variant, from its page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-button-filled-container-color: var(--mo-sys-color-tertiary);
  --mo-comp-button-filled-label-text-color: var(--mo-sys-color-on-tertiary);
}
```

## Build a block on the button

A new block can reuse the button's classes, so every theme styles it. A call to action block shows a product's actions as buttons under its name.

1. Create the app's block folder, `src/apps/offers/blocks/call-to-action/`
2. Store the block as an `ItemList` whose entries are `Product` items. Each product's `potentialAction` holds its buttons:

```json
{
  "@type": "ItemList",
  "@id": "c8d2",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e3k5",
      "position": 1,
      "item": {
        "@type": "Product",
        "name": "Pro",
        "potentialAction": [
          { "@id": "a3p4", "name": "Buy Pro", "target": "/buy/pro/", "componentType": "FilledButton" },
          { "@id": "a4r8", "name": "Compare plans", "target": "/pricing/", "componentType": "TextButton" }
        ]
      }
    }
  ]
}
```

3. Render each action with the button's classes, and a class of the block's own for the layout:

```html
<div class="mo-block-call-to-action__actions">
  <a class="mo-button mo-button--filled" href="/buy/pro/">Buy Pro</a>
  <a class="mo-button mo-button--text" href="/pricing/">Compare plans</a>
</div>
```

```css
.mo-block-call-to-action__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Apps](../../apps/overview.md), for what an app adds and how its code runs
- [Themes](../../develop/themes.md), for how a theme sets tokens
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/buttons/specs) of buttons in Material 3

## What's missing

- The file names inside an app's `blocks/<type>/` folder, and how a block declares the layouts it may go on
- Which `componentType` an app's own block stores, when it isn't one of the components in [Blocks](../../develop/blocks.md#components)

## Open questions

None.
