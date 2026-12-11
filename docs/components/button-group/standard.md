# Standard button group

A standard button group adds interaction between adjacent buttons when a button is selected or activated, and hugs the width of its buttons.

The standard button group is available in M3 Expressive, and web Expressive is listed as "Unavailable". This page follows the specs, and the [Specs](specs.md) page lists the tokens of every size.

## Stored data

By default, the `buttons` view draws a standard button group. Another theme may draw it differently, and any theme may use this variant for any view that draws a button group.

```block
"@type": ItemList
view: buttons
itemListElement:
  - name: Get started
    url: /get-started/
  - name: Pricing
    url: /pricing/
  - name: Contact
    url: /contact/
```

## HTML

This markup is inferred and is Morpheme's choice, because Material 3 gives no HTML. The button style, here `mo-filled-tonal-button`, is the default; another theme may use another button style.

```html
<div class="mo-standard-button-group">
  <a class="mo-filled-tonal-button" href="/get-started/">Get started</a>
  <a class="mo-filled-tonal-button" href="/pricing/">Pricing</a>
  <a class="mo-filled-tonal-button" href="/contact/">Contact</a>
</div>
```

## Tokens

A theme overrides these tokens for the small size. The values are the ones of the token set "Button group standard - Size - Small", and every size has the same five tokens with its own value. See [Specs](specs.md#tokens) for the tokens of every size.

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
