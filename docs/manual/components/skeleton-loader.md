# Skeleton loader

A skeleton loader is a placeholder that hints at where content will appear while it loads. M3 prints it only as a transition pattern, with no component page, so the component is a CMS part.

## Overview

**Built from:** M3's *Transition patterns*, section *Skeleton loaders*, and *Applying transitions*, *Stable layouts*. The pattern is M3's (level 2 of the order of priority: Material 3); the shapes, the tokens and the two parts (`SkeletonLoader`, `SkeletonRegion`) are the theme's own because M3 prints none. The owner approved the component (1 Dec 2026: "Yes to the skeleton loader too") and its use on every site (8 Dec 2026: "Skeleton approved"; "We agree on this is a cms and something that needs to be handled on all pages on any future site").

What M3 prints:

- "Skeleton loaders are UI abstractions that hint at where content will appear once it's loaded. They're used in combination with other transitions to reduce perceived latency and stabilize layouts as content loads."
- "Skeleton loaders have a subtle pulsing animation to indicate indeterminate progress. It starts at the top left of the screen and moves down to the bottom right."
- "Once content is loaded, it quickly fades in on top of the skeleton loader."
- *Stable layouts*: "Use skeleton loaders so that UI elements are coherent and stable during a transition. Avoid content shifting positions or instantly popping in as it loads." Do: "skeleton loaders with a subtle pulsing animation to stabilize a layout as it loads". Don't: "Content should not pop in and shift locations during a transition".
- Reduced motion: "Disable decorative effects like parallax or shape morphing"; "Use subtle fades instead of intense sliding or scaling animations".

[Source: https://m3.material.io/styles/motion/transitions/transition-patterns, https://m3.material.io/styles/motion/transitions/applying-transitions]

## Specs

Files: `theme/ui/SkeletonLoader.tsx`, `theme/styles/ui/skeleton.css`, `theme/styles/tokens/ui/comp/skeleton.css`. Use `SkeletonLoader` and `SkeletonRegion` from `src/ui.tsx` in the editor; theme and block code imports `@theme/ui/SkeletonLoader`. The gallery entry is in `src/CommunicationParts.tsx`.

| Part | Class | Props that matter |
| :--- | :--- | :--- |
| `SkeletonLoader` | `mo-skeleton` with `mo-is-text`, `mo-is-rectangle` or `mo-is-circle` | `shape`, `width`, `height` (any CSS length, to fit what it stands for). It holds no text and has `aria-hidden="true"`. |
| `SkeletonRegion` | `mo-skeleton-region` with `mo-is-loading` or `mo-is-loaded`; inside, `mo-skeleton-region__skeleton` and, once loaded, `mo-skeleton-region__content` | `loading`, `skeleton` (the placeholders, laid out as the content will be), `children`. It is `aria-busy` while loading. |

Tokens, all declared on `:root` in `theme/styles/tokens/ui/comp/skeleton.css` (M3 prints no tokens for this pattern; the values are as declared there):

| Token | Value as declared |
| :--- | :--- |
| `--mo-comp-skeleton-container-color` | `--mo-sys-color-surface-container-high` |
| `--mo-comp-skeleton-pulse-color` | `--mo-sys-color-surface-container-highest` |
| `--mo-comp-skeleton-pulse-direction` | `to bottom right`; `to bottom left` in right-to-left text |
| `--mo-comp-skeleton-pulse-width` | 40% |
| `--mo-comp-skeleton-text-height`, `-text-shape` | body-large line height; `--mo-sys-shape-corner-full` |
| `--mo-comp-skeleton-rectangle-height`, `-rectangle-shape` | 8rem; `--mo-sys-shape-corner-medium` |
| `--mo-comp-skeleton-circle-size`, `-circle-shape` | `--mo-comp-avatar-size` (the list item's leading avatar, [avatar](avatar.md)); `--mo-sys-shape-corner-full` |
| `--mo-comp-skeleton-delay` | 200ms |

Motion: the pulse repeats on `--mo-sys-motion-spring-slow-effects`; the content fades in, and the skeleton out, on `--mo-sys-motion-spring-fast-effects`. M3's text omits: every size, colour, shape, duration and token of a skeleton loader, so each value above is the CMS's.

## Guidelines

1. **Lay the skeleton out as the content will be**, in the same box, so nothing moves when the content arrives. Image frames reserve the image's own aspect ratio ([image-frame](image-frame.md)). [Applying transitions, *Stable layouts*]
2. **A skeleton shows only when the load runs past 200 ms.** A shorter load shows nothing. The editor does this in CSS with `--mo-comp-skeleton-delay`; an image does it in `lib/imageLoading.mjs` (`SKELETON_DELAY`); both are the CMS's, never a theme's. [Owner, 8 Dec 2026: "Skeleton approved"; M3, Loading indicator and Progress indicators, Guidelines: "Short (between 200ms and 5s)", as read by the spec `docs/superpowers/specs/2026-12-08-loading-states-design.md`, section 1]
3. **One pulse for the page.** Every loading frame and region shows one band, at one place on the screen, moving from the top left to the bottom right (mirrored right to left), always the same way, starting and ending off the page. Each element's animation is put in phase with the page's by `inPhase` in `lib/imageLoading.mjs` (a negative `animation-delay`). [M3, Skeleton loaders; spec section 3, item 5]
4. **The band moves on the compositor.** The band is a layer of its own inside each loading frame and region, clipped by it and moved by `transform` only: no animated custom property and no `background-attachment: fixed`. [MWG: `motion` ("Prefer to animate `opacity` and `transform`"); plan `2026-12-02-0-19-9.md`, batch 12 step 7 (Architect, 9 Dec 2026)]
5. **Reduced motion: no pulse.** The placeholders stand still; the content still fades in. [Applying transitions, *What makes a good transition?*; page transitions plan, rule 3]
6. **Content fades in on top**, never pops in. [Skeleton loaders: "quickly fades in on top of the skeleton loader"]
7. **Where it is used:** the editor's Pages, Posts and Media lists (`src/ListLoading.tsx`), the editor's start screen (`src/StartLoading.tsx`), and every image on every site through the image frame. Anything else that loads content after the page has appeared uses `SkeletonLoader` and `SkeletonRegion`, never its own spinner or grey box. [Owner, 8 Dec 2026, as above]
8. **A theme restyles it through the tokens** and takes the skeleton's CSS from the CMS's global stylesheet. It does not write its own loading state. [spec section 2]

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/styles/motion/transitions/transition-patterns, https://m3.material.io/styles/motion/transitions/applying-transitions · MWG: motion · Every site: gets the same skeleton and the same 200 ms rule with no work by the site owner; a theme sets `--mo-comp-skeleton-*` on `:root` (it is the component's tokens) and an app uses `SkeletonLoader` and `SkeletonRegion` for content it loads.
