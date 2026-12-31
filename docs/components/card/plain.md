# Plain card

A plain card, with `componentType: PlainCard`, shows an entry without a border, a background, or a shadow

- For an image or a video with text below it or beside it, right on the page
- The [Image and text block](../../develop/blocks/image-and-text/overview.md) and the newest post of the [Blog posts block](../../develop/blocks/blog-posts/overview.md) use it
- The [Cards block](../../develop/blocks/cards/overview.md) doesn't offer it, because its cards always have a frame
- Morpheme's own variant: Material 3 has the elevated, filled, and outlined card

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `PlainCard` |
| Class | `mo-card mo-card--plain`, with `mo-card--media-leading` or `mo-card--media-trailing` when the image is at the side |
| Tokens | `--mo-comp-plain-card-*` |

## How it looks

- **Media:** the image or video has rounded corners of its own
- **Text:** it lines up with the edge of the media and of the page's text, because there is no frame to keep a distance from
- **At the side:** from the expanded breakpoint up, the media takes 7 of 12 parts of the card's width and the text takes 5, centered beside it. In a narrower window the media is on top
- **Link:** when a visitor points at a card with a `url`, the image grows a little and the headline takes the primary color. Keyboard focus shows a focus ring around the whole card

## HTML

An entry with its image on the left:

```html
<h2 id="bakery">Our bakery</h2>
<ul class="mo-block-cards" aria-labelledby="bakery">
  <li>
    <a class="mo-card mo-card--plain mo-card--media-leading mo-block-cards__card" href="/bakery/">
      <div class="mo-card__media">
        <img src="/media/loaves.webp" alt="Six loaves cooling on a wooden shelf" width="1200" height="750" />
      </div>
      <div class="mo-card__body">
        <div class="mo-card__headline">Baked every morning</div>
        <div class="mo-card__supporting">We start at four, so the bread is warm when you come in.</div>
      </div>
    </a>
  </li>
</ul>
```

## Tokens

To change the plain card in your theme, set these tokens. They are Morpheme's own, named the way Material 3 names a card's tokens.

```css
:root {
  --mo-comp-plain-card-media-shape: var(--mo-sys-shape-corner-extra-large);
  --mo-comp-plain-card-headline-color: var(--mo-sys-color-on-surface);
  --mo-comp-plain-card-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-plain-card-hover-headline-color: var(--mo-sys-color-primary);
  --mo-comp-plain-card-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-plain-card-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-plain-card-focus-indicator-color: var(--mo-sys-color-secondary);
}
```

## Read more

- [Data](data.md), for what the block stores. Every variant stores the same data, with its own `componentType`
- [Card](overview.md), for the other variants, the [fields](data.md#fields) a card reads, and its [accessibility](accessibility.md)
- [Media at the side](data.md#media-at-the-side), for `mediaPlacement`
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Guidelines](https://m3.material.io/components/cards/guidelines) of cards in Material 3, for a card with its image at the side

## What's missing

None.

## Open questions

None.
