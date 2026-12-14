# Card

The markup, classes, and tokens of a card

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-block-cards` on the list, and on each card: Elevated card: `mo-elevated-card`<br>Filled card: `mo-filled-card`<br>Outlined card: `mo-outlined-card` |
| Variant classes | None |
| Tokens | `--mo-comp-elevated-card-*`, `--mo-comp-filled-card-*`, `--mo-comp-outlined-card-*` |

## Markup

A card is a link or a container:

- **Link:** a card with a `url` is an `a` element, and the whole card opens the page
- **Container:** a card without a `url` is a `div`, and holds its own buttons
- **Action area:** when the block has `moreText`, a card is never a link. It's a `div` with a text button at its end that opens the `url`

The cards are items of a `ul`, named by the heading right above the block:

```html
<h2 id="features">Features</h2>
<ul class="mo-block-cards" aria-labelledby="features">
  <li>
    <a class="mo-outlined-card mo-block-cards__card" href="/speed/">
      <div class="mo-outlined-card__body">
        <div class="mo-outlined-card__headline">Fast</div>
        <div class="mo-outlined-card__supporting">Pages are served from the edge.</div>
      </div>
    </a>
  </li>
</ul>
```

A card in a block with `moreText` set to "Read more":

```html
<li>
  <div class="mo-outlined-card mo-block-cards__card">
    <div class="mo-outlined-card__body">
      <div class="mo-outlined-card__headline">Fast</div>
      <div class="mo-outlined-card__supporting">Pages are served from the edge.</div>
    </div>
    <div class="mo-outlined-card__actions">
      <a class="mo-button mo-is-text" href="/speed/">Read more</a>
    </div>
  </div>
</li>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/cards/specs) of cards in Material 3

## What's missing

None.

## Open questions

None.
