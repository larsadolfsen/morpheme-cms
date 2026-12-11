# Connected button group

A connected button group puts 2dp between its buttons and changes only the shape of the button being selected or activated.

The connected button group is available in M3 Expressive and as the segmented button in M3, and web Expressive is listed as "Unavailable". This page follows the specs, and the [Specs](specs.md) page lists the tokens of every size.

## Stored data

A writer picks this variant with `variant: connected`. When `variant` is left out, the variant is `standard`. The `buttons` view draws each button as its own `mo-button`, with no group around them.

Material 3 asks for a connected group to be used with single-select or multi-select patterns of toggle buttons, and to be avoided when none of the buttons can be toggled. The buttons this view draws are links, which can't be toggled, so the example below shows what the view supports today, not a selection. The button group component, `mo-button-group`, takes a selection of one, any number or exactly one, and the parts showcase uses it that way. See [Guidelines](guidelines.md#connected-button-groups).

```block
"@type": ItemList
view: buttons
variant: connected
itemListElement:
  - name: Day
    url: /schedule/day/
  - name: Week
    url: /schedule/week/
  - name: Month
    url: /schedule/month/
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

These tokens set the small size. The values are the ones of the token set "Button group connected - Size - Small", except the container shape, which comes from Material 3's token file. Every size has the same six tokens with its own values. Material 3's dp values are written as CSS `px`. See [Specs](specs.md#tokens) for the tokens of every size.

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

## Read more

- [Button groups specs](https://m3.material.io/components/button-groups/specs) in Material Design 3: the variants, measurements and token sets.
