# Lightbox

The Lightbox shows an image or a video bigger, over the page, with next and previous, a caption, a count and zoom. M3 has no Lightbox or image viewer page, so it is a CMS part.

## Overview

**Built from** (the owner's rule in `docs/material-deviations.md`: "M3 prints no lightbox or image viewer"):

| Part | M3 page it rests on | Level of the order of priority |
| :--- | :--- | :--- |
| The container, scrim, focus trap, Escape and focus return | Dialogs (basic dialog; M3 prints no spec tab for it in the text read, the container is the theme's `Dialog`) | 2, Material 3 |
| The images in a row that snaps, one at a time, with swipe | Carousel, Full-screen layout: "Full-screen carousels fill the window edge-to-edge", padding between elements 16dp; snap-scrolling | 2, Material 3 |
| Opening and closing from the tapped image | Transition patterns, *Container transform*: "seamlessly transform an element to show more detail", used with "image galleries" | 2, Material 3 |
| Moving to the next or previous image | Transition patterns, *Lateral*: "does not use a fade or parallax effect", "used with a Carousel component" | 2, Material 3 |
| Double tap, pinch, `+` and `-` buttons, pan | Gestures and Desktop interaction (see *Guidelines*) | 2, Material 3 |
| The lightbox as a whole, its see-through container over the scrim | none | 4, self-made: the theme's decision recorded in `docs/material-deviations.md` ("The lightbox") |

[Source: https://m3.material.io/components/dialogs/overview, https://m3.material.io/components/carousel/specs, https://m3.material.io/styles/motion/transitions/transition-patterns]

## Specs

Files: `theme/ui/Lightbox.tsx` (markup), `theme/ui/lightboxControl.ts` (what it does in a browser), `theme/ui/lightboxMath.mjs` (pure arithmetic, tested), `theme/styles/ui/lightbox.css`, `theme/styles/tokens/ui/comp/lightbox.css`.

| Item | Value |
| :--- | :--- |
| Element | a modal `<dialog>` (`lightboxModalClass`, which is `dialogModalClass` plus `mo-lightbox__modal`) holding `div.mo-dialog.mo-lightbox` |
| Parts | `mo-lightbox__header`, `__zoom`, `__content`, `__stage`, `__track`, `__item`, `__figure`, `__image`, `__video`, `__frame`, `__caption`, `__previous`, `__next`, `__count` |
| Compact (below 600 dp) | the whole window, no corner, 16 dp between two images, no padding round an image; Previous and Next are not drawn |
| From medium (600 dp) | the window less 56 dp on each side (`calc(100% - 7rem)`), corner `--mo-comp-dialog-container-shape` (28 dp, M3's dialog corner); Previous and Next at the sides |
| Header | close `IconButton` at the start, `remove` (zoom out) and `add` (zoom in) `IconButton` at the end, minimum height 3.5rem |
| Tokens | `--mo-comp-lightbox-ink` (controls and text, from `--mo-comp-theme-on-scrim-colour`); `--mo-comp-lightbox-surface` (the container, see-through over the scrim) |
| Zoom tokens (on `.mo-lightbox__image`) | `--mo-comp-lightbox-zoom-double-tap` (2), `-zoom-limit`, `-zoom-origin-x`, `-zoom-origin-y`, `-zoom-factor`, `-zoom-scale`, `-pan-x`, `-pan-y`; the script sets limit, origin, factor and pan |
| Video token | `--mo-comp-lightbox-ratio` (set by the script on the video box) |
| Motion | scrim and controls fade in on `--mo-sys-motion-spring-default-effects`; the zoom and its pan back move on `--mo-sys-motion-spring-default-spatial`; a drag or a pinch moves the image at once |

Props of `Lightbox` (all texts are the site's, in its language): `label`, `closeLabel`, `previousLabel`, `nextLabel`, `zoomInLabel`, `zoomOutLabel`, `className`; the rest goes on the `<dialog>`. The track is empty: `lightbox(el, { count })` fills it. Use `Lightbox` and `lightbox()` from `@theme/ui/Lightbox` and `@theme/ui/lightboxControl`; the editor does not use it, so `src/ui.tsx` has no wrapper. A block that shows images gives each `LightboxImage` its `from` (the item's image or media) so the transition has a partner.

M3's text omits for this part: every measurement of the Lightbox (M3 has no page), the dialog's spec tab (not in the text read), the carousel's colour roles and tokens (an image in a table). Values here are the CMS's, as declared in `theme/styles/tokens/ui/comp/lightbox.css`.

## Guidelines

1. **One image at a time, never cropped.** Each image keeps its own proportions with its caption under it; a video is whole in its own ratio. [M3 Carousel, Specs, Full-screen: "The full-screen layout shows one edge-to-edge large item"; Guidelines: "Use snap-scrolling for full-screen layouts"]
2. **The track snaps** with CSS scroll-snap; a swipe, a trackpad and the arrow keys move one image. [Carousel, Guidelines; MWG: `carousel`]
3. **A swipe is the way on a phone.** Previous and Next are not drawn below 600 dp (keys still work). [Carousel, Guidelines, Scrolling]
4. **Open and close are a container transform.** The tapped image grows into the Lightbox's image and shrinks back. The 28 dp corners of the item morph to the Lightbox's corner, never square in between. Only the scrim fades in; the page behind stays as it is (its root snapshot's opacity stays 1). It closes into the item of the image in view, which after a swipe is not the tapped one; focus goes to that item and the row is not scrolled back. With reduced motion, or an item not in view, it is a plain fade. [Transition patterns, *Container transform*; Applying transitions: "Use a container transform transition for hero moments rather than a forward and backward transition", "Don't use forward and backward transitions on hero moments like opening a photo memory"; reduced motion: "Use subtle fades instead of intense sliding or scaling", "Disable decorative effects like parallax or shape morphing"; owner, 9 Dec 2026: "Run batch 15" (0.19.9 plan, batch 15 A1 to A3)]
5. **Next, Previous, Home, End and the arrow keys are a lateral move made by the track itself.** The scroll position is set at once, then the track's `transform` animates from the old place to none, so the old and the new image move together on the slow spatial spring. No fade, no bounce, no `document.startViewTransition()` and no `::view-transition` during the move (a document transition makes the whole page a snapshot, blocks pointer events and loses presses). Two quick presses on Next move two images. Under reduced motion it is a short fade. Right to left mirrors the direction (the arrow keys swap). [Transition patterns, *Lateral*; Applying transitions, *Unified direction*, *Simple style*; MWG: `carousel`, `motion`, `scoped-component-transitions`; owner, 9 Dec 2026: "Run batch 15" (plan batch 15 A7)]
6. **Focus stays in the dialog.** A double click on Next or a click on a disabled Previous or Next leaves focus in the dialog and the keys keep working; a zoom button that becomes disabled hands its focus to the other button or to the track. [Dialogs: a modal dialog traps focus; owner, 9 Dec 2026: "Run batch 15" (A4)]
7. **Zoom, five ways, one step.** Double tap or double click toggles between fit and 2x at the point tapped; a pinch of two fingers or of a touchpad (`wheel` with `ctrlKey`) zooms round the centre of the pinch; `+` and `-` keys; two icon buttons in the header. Zoom goes from fit to the image's own size and never beyond it; an image that is not larger than it is shown is not zoomable (buttons disabled). [https://m3.material.io/foundations/interaction/gestures read 9 Dec 2026: "Double tap: Two quick taps allows people to zoom in and out of content", "Pinch: People can scale surfaces", "Compound gestures"; https://m3.material.io/foundations/desktop/interaction, *Zooming & panning*: "Single-pointer control: Include dedicated + and - icon buttons", "Touchpads: Support a two-finger pinch-to-zoom gesture"; plan `2026-12-01-carousel-lightbox-m3-gaps.md`, section 3]
8. **No gap after a double tap, no jump at the start of a pinch.** The pinch takes up where the double tap left the image. [Gestures: "UI elements should respond to gestures in real time"; owner, 9 Dec 2026: "Run batch 15" (A5)]
9. **Pan while zoomed.** A finger, pen, mouse or touchpad drag, and scroll, pans the image, kept so its edges leave no gap. While zoomed a swipe pans and does not go to the next image; back at fit it goes on. A mouse shows the grab hand. [Desktop interaction: "For zoom-first content, people should be able to pan by clicking and dragging with a mouse or touchpad once zoomed in"; MWG: `drag`]
10. **Moving to another image and closing reset the zoom to fit.** Closing resets at once so the shrink starts from the fitted image. [Plan section 3, decision 3]
11. **The largest copy.** A zoomed image takes the largest `srcset` copy once it is decoded, keeps the copy it has until then (no blank, no jump), and goes back to the fitted copy at fit. After a rotation or a resize the copy is picked again for the new size. [Plan section 3, decision 4; owner, 9 Dec 2026: "Run batch 15" (A6)]
12. **Reduced motion:** the zoom steps happen at once. [Plan section 3, decision 5]
13. **Back closes it.** Opening pushes one history entry with no address change; closing another way removes it. [owner, 1 Dec 2026, page transitions plan]
14. **The count is announced politely** (`aria-live`), in the site's text (`{index} of {total}`).

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/dialogs/overview, /components/carousel/overview, /specs, /guidelines, /styles/motion/transitions/transition-patterns, /applying-transitions, /foundations/interaction/gestures, /foundations/desktop/interaction · MWG: carousel, motion, scoped-component-transitions, drag · Every site: gets the same Lightbox from its blocks (carousel, image grid); a theme sets `--mo-comp-lightbox-*` on `.mo-lightbox` and system tokens on `:root`; the transitions are the CMS's, not a theme's (owner, 1 Dec 2026: "We don't look at other themes right now").
