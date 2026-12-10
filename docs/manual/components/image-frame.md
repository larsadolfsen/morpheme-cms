# Image frame

The image frame is the span every image the CMS draws sits in. It reserves the image's box, shows the skeleton while the image loads and fades the image in on top. M3 has no page for it, so it is a CMS part; this page also holds the image tile.

## Overview

**Built from:** M3's *Transition patterns*, *Skeleton loaders* ("Once content is loaded, it quickly fades in on top of the skeleton loader") and *Applying transitions*, *Stable layouts* ("Avoid content shifting positions or instantly popping in as it loads"). The frame is the skeleton loader's use for images: read [skeleton-loader](skeleton-loader.md) for the pulse, the tokens and the 200 ms rule. Level of the order of priority: 2 (Material 3); the frame, its classes and its script are the CMS's, because M3 prints none. Owner, 8 Dec 2026: "the current blurred version is really bad and looks like a misstake. Let's just use skeleton loader as the first version"; "We agree on this is a cms and something that needs to be handled on all pages on any future site".

[Source: https://m3.material.io/styles/motion/transitions/transition-patterns, https://m3.material.io/styles/motion/transitions/applying-transitions; `docs/superpowers/specs/2026-12-08-loading-states-design.md`]

## Specs

Files: `theme/ui/ImageFrame.tsx`, `lib/imageLoading.mjs` (`frameOf`, `frameHtml`, `inPhase`, `startImageLoading`, `SKELETON_DELAY`), `lib/imageLoadingBuild.mjs` (adds the script to every built page), the rules in `theme/styles/ui/skeleton.css`, the tokens in `theme/styles/tokens/ui/comp/skeleton.css` (the frame has none of its own).

| Item | Value |
| :--- | :--- |
| Element | `<span class="mo-image-frame">` around an `<img>` (or the `<picture>` holding it) |
| Classes | `mo-image-frame`; `mo-is-loading`, `mo-is-loaded`, `mo-is-failed` set by the script; the image's own class goes on the frame, so a rule on it styles the frame |
| Size | the image's `width` and `height` as `aspect-ratio`; `sized: false` for a part sized by its own tokens (an avatar, a cut image's crop box); an image of no known size has no frame |
| Skeleton | the frame's `::before` in `--mo-comp-skeleton-container-color`, shown while `mo-is-loading` |
| Loaded | the image fades in on `--mo-sys-motion-spring-fast-effects`, the skeleton out |
| Failed | the skeleton goes; the browser's broken-image mark and the alt text show in the frame, which keeps its size |
| Use | views and layouts draw images with `theme/components/Img` (`Img.tsx`, `Img.astro`); a view with its own markup uses `ImageFrame` from `@theme/ui/ImageFrame` (props `className`, `width`, `height`, `sized`, `style`); text written as HTML (Markdown images, the video's still image, the editor's preview) uses `frameHtml` or `frameOf` from `lib/imageLoading.mjs` |

M3's text omits: the frame, its classes and its sizes (M3 prints no image loading state); every value is the CMS's, as declared in the files above.

### Image tile

`ImageTile` (`theme/ui/ImageTile.tsx`; in the editor `SiteImageTile` from `src/themeUi.ts`) is the Library's and the pickers' tile: the theme's `Card` with media, the image only, in its own proportions (`ratio`, width over height, so the box is there before the image loads), as a button that picks it. Props: `ratio`, `selected` (undefined means it is not a choice), `label` (the tile's name for a screen reader), `kind` (a `CardKind`, default `filled`), `children` (the image). It is built from M3 Cards with media (level 2) and rests on the card's tokens (`--mo-comp-card-*`); read M3 Cards, Specs for its measurements. Selection is M3's: a check mark and the selected surface, never a ring. Tiles in a grid stand in staggered columns (`mo-staggered-grid`).

## Guidelines

1. **Every image the CMS draws sits in a frame.** A theme or app view draws images through `Img` or `ImageFrame`, never a bare `<img>`; the Lightbox's images are the one exception, and it keeps its own wait for an image that is loading. [Spec section 3, items 1 and 11]
2. **A rule that places an image by its parent or its class styles the frame.** Write `> .mo-image-frame`, not `> img`. [Spec section 3, item 1]
3. **The skeleton shows only when the image has not arrived 200 ms after it came into view**, and only before its first pixel, at most once, never again for a new `currentSrc`. A cached image or one that arrives sooner draws with no skeleton and no fade. [M3 Skeleton loaders and the 200 ms of the skeleton loader page; spec section 3, item 3]
4. **A moving image is never marked.** No image is marked while a view transition runs, and an element with a `view-transition-name` (the arriving hero image) is never marked. [Spec section 3, item 4]
5. **Without the script every image draws as it arrives.** Nothing is hidden before the script has marked it, so the first large image is never held back. [Spec section 3, item 6]
6. **One script, every page, every theme.** The build adds `startImageLoading` at the end of every built page's `<body>`, allowed by hash; the editor's page preview calls the same module. Images added later (the carousel, an app) are watched too. [Spec section 3, item 7]
7. **One pulse:** a frame's pulse is the skeleton's, put in phase with the page's by `inPhase`. [Spec section 3, item 5; skeleton loader, guidelines 3 and 4]
8. **No blurred preview.** An image is its skeleton, then the image; the CMS draws no blurred placeholder. [Owner, 8 Dec 2026, as above]
9. **Reduced motion:** the skeleton stands still; the image still fades in. [Applying transitions; the skeleton loader page]
10. **A video's player** takes the still image's box and shows the skeleton until it has loaded. [Spec section 3, item 9]

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/styles/motion/transitions/transition-patterns, https://m3.material.io/styles/motion/transitions/applying-transitions · MWG: none read · Every site: every image of every site, theme and app loads under the same frame and script with nothing to do for the site owner; a theme restyles it through `--mo-comp-skeleton-*` and an app that makes images at run time uses the frame's markup and classes.
