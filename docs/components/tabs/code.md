# Tabs

The markup, classes, and tokens of tabs

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-tabs` |
| Variant classes | Primary tabs: `mo-is-primary`<br>Secondary tabs: `mo-is-secondary` |
| Tokens | `--mo-comp-primary-navigation-tab-*`, `--mo-comp-secondary-navigation-tab-*` |

## Markup

Tabs that open pages are links in a `nav`, with the open page marked by `aria-current`. Tabs that switch views on one screen use the `tablist` and `tab` roles:

```html
<div role="tablist" aria-label="Media">
  <button type="button" role="tab" aria-selected="true" aria-controls="images">Images</button>
</div>
<div id="images" role="tabpanel">…</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/tabs/specs) of Tabs in Material 3

## What's missing

None.

## Open questions

None.
