# Connected button group

A connected button group puts 2dp between its buttons and changes only the shape of the button being selected or activated.

Per the Specs tab, the connected button group is available in M3 Expressive and as the segmented button in M3, and the Overview tab lists web Expressive as "Unavailable". This page follows the Specs tab, and the [Specs](specs.md) page lists the tokens of every size.

## Stored data

```block
"@type": ItemList
view: buttons
itemListElement:
  - name: Day
    url: /schedule/day/
  - name: Week
    url: /schedule/week/
  - name: Month
    url: /schedule/month/
```

## HTML

The tabs print no HTML, so this markup is inferred from them: Morpheme's own. The button style, here `mo-filled-tonal-button`, is the base theme's choice, as with the card variant.

```html
<div class="mo-connected-button-group">
  <a class="mo-filled-tonal-button" href="/schedule/day/">Day</a>
  <a class="mo-filled-tonal-button" href="/schedule/week/">Week</a>
  <a class="mo-filled-tonal-button" href="/schedule/month/">Month</a>
</div>
```

## Tokens

A theme overrides these tokens for the small size. The values are the ones the Specs tab prints for its token set "Button group connected - Size - Small", except the container shape, which comes from Material 3's token file. Every size has the same six tokens with its own values. See [Specs](specs.md#tokens) for the source of each token.

```css
:root {
  --mo-button-group-connected-small-container-height: 40px;
  --mo-button-group-connected-small-between-space: 2px;
  --mo-button-group-connected-small-container-shape: var(--mo-shape-corner-full);
  --mo-button-group-connected-small-inner-corner-corner-size: 8px;
  --mo-button-group-connected-small-pressed-inner-corner-corner-size: 4px;
  --mo-button-group-connected-small-selected-inner-corner-corner-size: 50%;
}
```
