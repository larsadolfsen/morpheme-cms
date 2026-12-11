# Standard button group

A standard button group is a button group with `componentType: StandardButtonGroup`, and this page has its stored data, its markup, and the tokens a theme fills.

## Stored data

```block
"@type": ItemList
componentType: StandardButtonGroup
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

This markup follows the button group component, `mo-button-group` with `mo-is-standard`, and its buttons `mo-button` with a kind. The kind, here `mo-is-tonal`, can be filled, tonal, outlined or text. The group is a `group` with a name. Material 3 gives no HTML, so this is Morpheme's choice.

```html
<div role="group" aria-label="Pages" class="mo-button-group mo-is-standard">
  <a class="mo-button mo-is-tonal" href="/get-started/">Get started</a>
  <a class="mo-button mo-is-tonal" href="/pricing/">Pricing</a>
  <a class="mo-button mo-is-tonal" href="/contact/">Contact</a>
</div>
```

## Tokens

These tokens set the small size. The values are the ones of the token set "Button group standard - Size - Small", and every size has the same five tokens with its own value. Material 3's dp values are written as CSS `px`.

```css
:root {
  --mo-comp-button-group-standard-small-container-height: 40px;
  --mo-comp-button-group-standard-small-between-space: 12px;
  --mo-comp-button-group-standard-small-pressed-item-width-multiplier: 15%;
  --mo-comp-button-group-standard-small-pressed-item-width-motion-spring-dampening: 0.9;
  --mo-comp-button-group-standard-small-pressed-item-width-motion-spring-stiffness: 1400;
}
```

## Read more

- [Button group](overview.md), for the fields a button group reads, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/button-groups/specs) of button groups in Material 3, for the variant's measurements and token sets
