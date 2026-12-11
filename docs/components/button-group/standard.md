# Standard button group

A standard button group adds interaction between adjacent buttons when a button is selected or activated, and hugs the width of its buttons.

The standard button group is available in M3 Expressive, and web Expressive is listed as "Unavailable". This page follows the specs, and the [Specs](specs.md) page lists the tokens of every size.

## Stored data

A writer picks this variant with `variant: standard`. It is also the variant when `variant` is left out. The `buttons` view draws each button as its own `mo-button`, with no group around them.

```block
"@type": ItemList
view: buttons
variant: standard
itemListElement:
  - name: Get started
    url: /get-started/
  - name: Pricing
    url: /pricing/
  - name: Contact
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

These tokens set the small size. The values are the ones of the token set "Button group standard - Size - Small", and every size has the same five tokens with its own value. Material 3's dp values are written as CSS `px`. See [Specs](specs.md#tokens) for the tokens of every size.

```css
:root {
  --mo-button-group-standard-small-container-height: 40px;
  --mo-button-group-standard-small-between-space: 12px;
  --mo-button-group-standard-small-pressed-item-width-multiplier: 15%;
  --mo-button-group-standard-small-pressed-item-width-motion-spring-dampening: 0.9;
  --mo-button-group-standard-small-pressed-item-width-motion-spring-stiffness: 1400;
}
```

## Read more

- [Button groups specs](https://m3.material.io/components/button-groups/specs) in Material Design 3: the variants, measurements and token sets.
