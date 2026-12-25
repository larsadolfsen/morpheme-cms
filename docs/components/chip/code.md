# Chip

The markup, classes, and tokens of a chip, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Assist chip: `mo-chip mo-chip--assist`<br>Filter chip: `mo-chip mo-chip--filter`<br>Input chip: `mo-chip mo-chip--input`<br>Suggestion chip: `mo-chip mo-chip--suggestion` |
| Variant classes | None |
| Tokens | `--mo-comp-assist-chip-*`, `--mo-comp-filter-chip-*`, `--mo-comp-input-chip-*`, `--mo-comp-suggestion-chip-*` |

## Markup

A chip that opens a page is an `a` element. A chip that does something on the page is a `button`, with `aria-pressed` when it can be chosen. A set of chips has a name:

```html
<div class="mo-chip-set" role="group" aria-label="Filter images">
  <button type="button" class="mo-chip mo-chip--filter" aria-pressed="true">Food</button>
  <button type="button" class="mo-chip mo-chip--filter" aria-pressed="false">Harbor</button>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a chip in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the entry's `keywords`, `category`, or `recipeCategory`. See [Data](data.md)
2. Render a `div` with `mo-chip-set`, `role="group"`, and a name, around the chips
3. Render each tag as a `button` with the variant's class, such as `mo-chip mo-chip--filter`, and `aria-pressed` for a filter
4. Give an input chip a remove button with its own name

## Use a chip in a theme

A theme changes a chip by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the chip, from its variant page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-filter-chip-flat-selected-container-color: var(--mo-sys-color-tertiary-container);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/chips/specs) of chips in Material 3

## What's missing

None.

## Open questions

None.
