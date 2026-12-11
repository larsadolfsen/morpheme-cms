# Elevated card

An elevated card has a drop shadow, which separates it from the background more than a filled card does and less than an outlined card does.

```block
"@type": ItemList
view: cards
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    image: /media/fast.webp
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
    icon: shield
```

Source: the [Guidelines tab on m3.material.io](https://m3.material.io/components/cards/guidelines) says elevated cards have a drop shadow, with more separation from the background than filled cards and less than outlined cards. The [Specs tab](https://m3.material.io/components/cards/specs) lists its container color role as Surface container low.

## Stored data

The `cards` view draws each item as a card. The theme draws it as an elevated card.

- The first item has a `url`, so the whole card is one link and has no buttons.
- The second has none, so it is a container.
- The image's alt text is the `description` of its media record. This one has none, so the image is decorative and `alt` is empty.

## HTML

```html
<ul class="mo-cards">
  <li>
    <a class="mo-elevated-card" href="/speed/">
      <img src="/media/fast.webp" alt="" width="640" height="360" loading="lazy">
      <h3>Fast</h3>
      <p>Static pages served from the edge.</p>
    </a>
  </li>
  <li>
    <article class="mo-elevated-card">
      <span class="mo-card-icon" aria-hidden="true">shield</span>
      <h3>Safe</h3>
      <p>No database and no plugins to patch.</p>
    </article>
  </li>
</ul>
```

## Tokens

A theme that uses the elevated card fills these tokens. The colors, opacities and sizes are the values the [Specs tab](https://m3.material.io/components/cards/specs) prints: its token table (Light, Default) gives a hex value for every color, and its Color section gives role names only. The container elevation levels and the shape are graphics on the tab, so they come from the Material 3 token file for `md.comp.elevated-card` alone.

```css
:root {
  --mo-elevated-card-container-color: var(--mo-color-surface-container-low);
  --mo-elevated-card-container-elevation: var(--mo-elevation-level1);
  --mo-elevated-card-container-surface-tint-layer-color: var(--mo-color-surface-tint);
  --mo-elevated-card-container-shape: var(--mo-shape-corner-medium);
  --mo-elevated-card-container-shadow-color: var(--mo-color-shadow);
  --mo-elevated-card-icon-color: var(--mo-color-primary);
  --mo-elevated-card-icon-size: 24px;
  --mo-elevated-card-disabled-container-elevation: var(--mo-elevation-level1);
  --mo-elevated-card-disabled-container-opacity: 0.38;
  --mo-elevated-card-disabled-container-color: var(--mo-color-surface);
  --mo-elevated-card-hover-container-elevation: var(--mo-elevation-level2);
  --mo-elevated-card-hover-state-layer-color: var(--mo-color-on-surface);
  --mo-elevated-card-hover-state-layer-opacity: var(--mo-state-hover-state-layer-opacity);
  --mo-elevated-card-focus-indicator-color: var(--mo-color-secondary);
  --mo-elevated-card-focus-indicator-thickness: var(--mo-state-focus-indicator-thickness);
  --mo-elevated-card-focus-indicator-outline-offset: var(--mo-state-focus-indicator-outer-offset);
  --mo-elevated-card-focus-container-elevation: var(--mo-elevation-level1);
  --mo-elevated-card-focus-state-layer-color: var(--mo-color-on-surface);
  --mo-elevated-card-focus-state-layer-opacity: var(--mo-state-focus-state-layer-opacity);
  --mo-elevated-card-pressed-container-elevation: var(--mo-elevation-level1);
  --mo-elevated-card-pressed-state-layer-color: var(--mo-color-on-surface);
  --mo-elevated-card-pressed-state-layer-opacity: var(--mo-state-pressed-state-layer-opacity);
  --mo-elevated-card-dragged-container-elevation: var(--mo-elevation-level4);
  --mo-elevated-card-dragged-state-layer-color: var(--mo-color-on-surface);
  --mo-elevated-card-dragged-state-layer-opacity: var(--mo-state-dragged-state-layer-opacity);
}
```
