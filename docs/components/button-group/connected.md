# Connected button group

A connected button group is a button group with `componentType: ConnectedButtonGroup`, and this page has its stored data, its markup, and the tokens a theme fills.

## Stored data

The buttons are links, so none is a toggle and the group has no selection.

```block
"@type": ItemList
componentType: ConnectedButtonGroup
name: Pages
itemListElement:
  - "@type": ListItem
    position: 1
    item:
      "@type": Thing
      name: Get started
      url: /get-started/
  - "@type": ListItem
    position: 2
    item:
      "@type": Thing
      name: Pricing
      url: /pricing/
  - "@type": ListItem
    position: 3
    item:
      "@type": Thing
      name: Contact
      url: /contact/
```

## HTML

This markup follows the button group component, `mo-button-group` with `mo-is-connected`, and its buttons `mo-button` with a kind. The kind, here `mo-is-tonal`, can be filled, tonal, outlined or text. The group is a `group` with a name. Material 3 gives no HTML, so this is Morpheme's choice.

```html
<div role="group" aria-label="Schedule view" class="mo-button-group mo-is-connected">
  <a class="mo-button mo-is-tonal" href="/schedule/day/">Day</a>
  <a class="mo-button mo-is-tonal" href="/schedule/week/">Week</a>
  <a class="mo-button mo-is-tonal" href="/schedule/month/">Month</a>
</div>
```

## Tokens

These tokens set the small size. The values are the ones of the token set "Button group connected - Size - Small", except the container shape, which comes from Material 3's token file. Every size has the same six tokens with its own values. Material 3's dp values are written as CSS `px`.

```css
:root {
  --mo-comp-button-group-connected-small-container-height: 40px;
  --mo-comp-button-group-connected-small-between-space: 2px;
  --mo-comp-button-group-connected-small-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-button-group-connected-small-inner-corner-corner-size: 8px;
  --mo-comp-button-group-connected-small-pressed-inner-corner-corner-size: 4px;
  --mo-comp-button-group-connected-small-selected-inner-corner-corner-size: 50%;
}
```

## Read more

- [Button group](overview.md), for the fields a button group reads, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/button-groups/specs) of button groups in Material 3, for the variant's measurements and token sets
