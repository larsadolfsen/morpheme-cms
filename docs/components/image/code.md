# Image

The markup, classes, and tokens of an image, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-image-frame`, on the frame around the `img` element |
| Tokens | None of its own. The skeleton uses the `--mo-comp-skeleton-` tokens |

## Markup

The frame has the image's shape, and the image fills it. `srcset` lists the sizes of the file, and `sizes` says how wide the image is on the page:

```html
<span class="mo-image-frame" style="aspect-ratio: 1600 / 1067">
  <img src="/images/bread.webp" srcset="/images/bread-800.webp 800w, /images/bread.webp 1600w" sizes="(min-width: 600px) 33vw, 100vw" width="1600" height="1067" alt="Six loaves cooling on a wooden shelf" loading="lazy" decoding="async">
</span>
```

- **Shape from the place:** a part that sets the size itself, like an avatar, puts its own class on the frame instead of the `aspect-ratio`. The image takes the frame's `object-fit` and corners
- **First image:** the largest image at the top of a page has `fetchpriority="high"` and no `loading="lazy"`, so it's there first
- **SVG:** an SVG has the same markup. It's always in the `src` of an `img` element, never written into the page, so a script inside it can't run and it loads nothing from outside

## Use an image in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the image from the entry's `item`. See [Data](data.md)
2. Render the frame with the image in it, as shown in the markup
3. Set `aspect-ratio` from `width` and `height`, or give the frame a class of the app's own that sets its size
4. Add no script. The site's own script shows the skeleton and fades the image in

## Build a block on the image

A new block can reuse the image, so it loads the same way everywhere. A recipe block is an app block that shows a round image beside its name.

1. Create the app's block folder, `src/apps/recipes/blocks/recipe/`
2. Store the image as the entry's `item`:

```json
{ "@type": "ImageObject", "@id": "m3q7z", "description": "A slice of vegan lasagne" }
```

3. Render the image's markup with the block's own class on the frame, and size it there:

```css
.mo-block-recipe__image {
  inline-size: var(--mo-ref-space-700);
  block-size: var(--mo-ref-space-700);
  border-radius: var(--mo-sys-shape-corner-full);
  object-fit: cover;
}
```

## Use an image in a theme

A theme changes the skeleton through its tokens in `styles/global.css`:

```css
:root {
  --mo-comp-skeleton-pulse-color: var(--mo-sys-color-surface-container-high);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Media](../../develop/media.md#every-image-is-an-imageobject), for how the sizes in `srcset` are made and chosen

## What's missing

None.

## Open questions

None.
