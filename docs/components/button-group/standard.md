# Standard button group

A standard button group adds interaction between adjacent buttons when a button is selected or activated, and hugs the width of its buttons.

Per the Specs tab, the standard button group is available in M3 Expressive, and the Overview tab lists web Expressive as "Unavailable". This page follows the Specs tab, and the [Specs](specs.md) page lists the tokens of every size.

## Stored data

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

The tabs print no HTML, so this markup is inferred from them: Morpheme's own. The button style, here `mo-filled-tonal-button`, is the base theme's choice, as with the card variant.

```html
<div class="mo-standard-button-group">
  <a class="mo-filled-tonal-button" href="/get-started/">Get started</a>
  <a class="mo-filled-tonal-button" href="/pricing/">Pricing</a>
  <a class="mo-filled-tonal-button" href="/contact/">Contact</a>
</div>
```

## Tokens

A theme overrides these tokens for the small size. The values are the ones the Specs tab prints for its token set "Button group standard - Size - Small", and every size has the same five tokens with its own value. See [Specs](specs.md#tokens) for the source of each token.

```css
:root {
  --mo-button-group-standard-small-container-height: 40px;
  --mo-button-group-standard-small-between-space: 12px;
  --mo-button-group-standard-small-pressed-item-width-multiplier: 15%;
  --mo-button-group-standard-small-pressed-item-width-motion-spring-dampening: 0.9;
  --mo-button-group-standard-small-pressed-item-width-motion-spring-stiffness: 1400;
}
```
