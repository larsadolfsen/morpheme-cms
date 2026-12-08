# Loading states on every site (design for 0.19.9 and 0.19.13)

**Status:** approved by the owner, 8 Dec 2026 ("Skeleton approved"; on the review's fade question, "B": images fade in as M3
prints, through the CMS's image component). Revision 2 after the review of 8 Dec 2026
(`docs/superpowers/reviews/2026-12-08-loading-states-design.md`) and revisions 3 to 5 after its second to fourth
rounds. Written by Architect (23).

## 0. Why

The CMS shows a skeleton while content loads, the same way on every site built with it, whatever its theme, content, connection or
apps, with nothing for the site owner to do. Owner, 8 Dec 2026: "We agree on this is a cms and something that needs to be handled on
all pages on any future site"; "I am worried that both you and the pm forget that the scope of a cms and not a single website"; on the
blurred image preview: "the current blurred version is really bad and looks like a misstake. Let's just use skeleton loader as the
first version."

Batch 12 of 0.19.9 builds `SkeletonLoader` (#1590) and uses it in the editor: one step for the Pages, Posts and Media lists (in place
of the plan's steps 2 to 4, Architect, 8 Dec 2026) and one for the start screen (owner, 8 Dec 2026). This spec adds the site's steps
after them and the contract's in 0.19.13; the 0.19.9 plan's batch 12 list (`plans/2026-12-02-0-19-9.md`) is changed to match.

## 1. What Material 3 prints

Read 8 Dec 2026 with Playwright, `https://m3.material.io/styles/motion/transitions/transition-patterns`, section *Skeleton loaders*
(M3 has no component page for it):

- "Skeleton loaders are UI abstractions that hint at where content will appear once it's loaded. They're used in combination with
  other transitions to reduce perceived latency and stabilize layouts as content loads."
- "Skeleton loaders have a subtle pulsing animation to indicate indeterminate progress. It starts at the top left of the screen and
  moves down to the bottom right."
- "Once content is loaded, it quickly fades in on top of the skeleton loader."

When a loading state shows at all: M3 prints a table of waits for its loading and progress indicators,
`https://m3.material.io/components/loading-indicator/guidelines` and `https://m3.material.io/components/progress-indicators/guidelines`,
read 8 Dec 2026, whose shortest row is "Short (between 200ms and 5s)". Applied by us to the skeleton: below 200 ms nothing shows.

## 2. What exists (feature/0.19.9, 8 Dec 2026)

- `SkeletonLoader` and `SkeletonRegion` (`theme/ui/SkeletonLoader.tsx`, public through `@morphemecms/cms/src/ui`), `.mo-skeleton` with
  `.mo-is-text|rectangle|circle`, `.mo-skeleton-region` with `.mo-is-loading|loaded` (`theme/styles/ui/skeleton.css`), tokens
  `--mo-comp-skeleton-*` and the registered `--mo-comp-skeleton-pulse-position` (`theme/styles/tokens/ui/comp/skeleton.css`), from
  #1590. The band's position is fixed to the window (`background-attachment: fixed`), but each region runs its own animation.
- Every theme's `styles/global.css` imports `@morphemecms/cms/theme/styles/global.css` first (skill `theme`, *It must have*), so the
  skeleton's CSS and tokens reach every theme; a theme restyles it through the tokens.
- A theme may replace `PageLayout.astro` and `PostLayout.astro` (`THEME_FILES`, `site/theme.mjs`). `lib/criticalCss.mjs` changes
  built pages after the build, but leaves a page untouched in several cases and writes before `</head>`. The video in a block or in
  the text is swapped from its still image to the player by a script in `theme/layouts/Base.astro` (`a[data-video]`).
- Images have a 20 px blurred preview: made in `scripts/responsive-images.mjs` (`blur`, in the image manifest), read by `placeholderOf` and
  `previewCss` (`site/images.mjs`), and drawn as an inline background by `theme/components/Img.astro`, `theme/components/Img.tsx`, the
  Markdown images (`site/images.mjs`), `PopupView.tsx`, `cards/LinkCards.tsx`, the carousel, the image grid and the video's still image,
  through `previewStyle` and a view's `placeholder` (`src/standard/view.tsx`; `defaults/standard.ts` fills it). `previewStyle` and
  `Image.placeholder` are public exports (`lib/public-imports.mjs`). Person and Testimonials, the theme's `Avatar`, `Chip` and `List`
  (`theme/ui/`), the still image of a video in the text (`lib/video.mjs`) and the editor preview's section image (`src/pagePreview.tsx`)
  draw bare `<img>`. Material's CSS places images by their direct parent (`> img` in `theme/styles/ui/card.css`, `theme/styles/base.css`,
  `theme/styles/prose.css`, `src/editor.css`) and by the image's own class (`.mo-text-section__image`). No theme or app in `morpheme-apps`
  uses the preview (the review checked).
- Most images are lazy (`loading="lazy"`): they start loading when scrolled near.

## 3. The design

1. **The image frame.** Every image the CMS draws is drawn inside a frame, `<span class="mo-image-frame">`, made by one function of the CMS
   (in `lib/imageLoading.mjs`) that the image component (`theme/components/Img.tsx` for views, `Img.astro` for layouts) and the places that
   write an image as text (the Markdown images in `site/images.mjs`, `lib/video.mjs`, `src/pagePreview.tsx`) all use. The frame takes the
   image's class and its `width` and `height` (as its `aspect-ratio`); the image inside fills the frame, with the frame's `object-fit`;
   `id="mo-hero"`, `data-mo-hero`, `alt`, `src`, `srcset`, `sizes` and every other attribute and handler (the carousel's `onLoad`, the video
   still's `onError`) stay on the `<img>`. For a cut image the crop box (`span.mo-site-picture__crop`) is the frame, one element with both
   classes (`mo-site-picture__crop` and the image's), keeping `position: relative; overflow: clip`, and the cut style (`lib/crop.mjs`) stays
   on the `<img>`. A `<picture>` written in a page's text is wrapped whole by the frame, never with the frame inside it. A part sized by its
   own tokens (the theme's `Avatar`, `Chip` and `List`) asks the function for a frame with no `aspect-ratio`, sized by the part's CSS. The
   frame holds the skeleton underneath (the skeleton's container and pulse tokens; never `.mo-is-rectangle`, whose size would override the
   image's) and the image on top. Drawn this way: Material's views (Person and Testimonials included), `PopupView.tsx`, the theme's
   `Avatar`, `Chip` and `List`, the still image of a video in the text and the editor preview's section image, so the preview matches the
   site. The Lightbox keeps its own wait for a loading image (`theme/ui/lightboxControl.ts`) and makes no frame. Step 1 changes every rule
   that places an image by its parent (`> img`) or by an image class in `theme/` and `src/` to the frame, and lists them in its pull request
   (`git grep`).
2. **Loading.** While an image is loading, its frame has `.mo-is-loading`: it shows the skeleton with the page's pulse and the image is not
   shown. When it has loaded, the frame has `.mo-is-loaded`: the image fades in on top (the fast effects spring) and the skeleton fades out.
   On failure the frame has `.mo-is-failed`: the skeleton goes and the browser's own broken-image mark and the image's alt text show in the
   frame, which keeps its size.
3. **When it shows.** Each image's clock starts when it first comes into view (an `IntersectionObserver` with no margin), or when the script
   runs for an image already in view. It is marked as loading only if its file has not arrived 200 ms later, and only before its first pixel
   (its `naturalWidth` is still 0), at most once, never again for a new `currentSrc` (a resize choosing another file). An image that is
   cached or arrives sooner draws as today, with no skeleton and no fade. Images added to the page later (the carousel, an app) are watched
   the same way (a `MutationObserver`).
4. **The moving image.** No image is marked while a view transition runs (`document.documentElement.matches(':active-view-transition')`: the
   page's arrival, the Lightbox's open and close, the editor's), and an element whose computed `view-transition-name` is not `none` (the
   arriving `#mo-hero`, `theme/ui/transitions.ts`) is never marked. Support for the selector is read once
   (`CSS.supports('selector(:active-view-transition)')`); without it, no transition counts as running and only the `view-transition-name`
   check applies. An image whose 200 ms pass while a transition runs is checked again when the transition ends, under the same rule (still
   only before its first pixel). An image is marked and its `load` and `error` listeners attached in one step, so no error can leave a frame
   hidden; a unit test in `lib/imageLoading.mjs` covers each case. A card's `data-mo-hero`, which only marks a possible move, does not stop
   its image from showing the skeleton.
5. **One pulse.** All loading frames show one band, at one place: each frame (and each of #1590's regions in the editor) runs its own pulse
   animation, started in phase with the page's (`animation-delay` set to minus `document.timeline.currentTime` modulo the pulse's duration),
   so the band stands at the same place on every frame without the whole page's style being worked out again on every frame. #1590 is
   merged, so step 1 changes its regions to the phase. If iOS Safari ignores `background-attachment: fixed`, the position is set another way
   that works there, in `skeleton.css` for the editor's regions too; the developer checks it on an iPhone and shows a screenshot in the pull
   request.
6. **Without the script** (scripts off, or the script fails) every image draws as it arrives. Nothing is hidden until the script has
   marked it, so the page's first large image is never held back.
7. **One script, every page, every theme.** The behaviour is one module of the CMS, `lib/imageLoading.mjs` (plain DOM, no framework;
   it holds the 200 ms constant, citing section 1). A build step of its own in the CMS's Astro integration (`astro.mjs`), run before
   `csp()` on every built page whatever its layout, adds one script at the end of `<body>`, allowed by hash. The editor's page preview
   (`src/pagePreview.tsx`) calls the same module on its frame.
8. **Styles.** The frame's rules live with the skeleton's rules (`theme/styles/ui/skeleton.css`) and use only its tokens, so every
   theme gets them and restyles them through those tokens. `lib/criticalCss.mjs` keeps them in every page's critical CSS, with
   `@property --mo-comp-skeleton-pulse-position`, the skeleton tokens, the keyframes and the reduced-motion `@media`, by an exact list
   with a unit test.
9. **The video player.** The swap from a video's still image to its player moves from `Base.astro` into the script of item 7, so it works
   whatever the layout. After a visitor starts a video, the player takes the facade's box (its aspect ratio: the still image's, or the
   facade's own when there is no still) and shows the skeleton until the player has loaded, then the player fades in.
10. **The blurred preview goes** (owner, 8 Dec 2026). In 0.19.9 the CMS stops drawing it everywhere: `Img.astro`, `Img.tsx`, the
    Markdown images, `PopupView.tsx`, Material's views and `defaults/standard.ts`, and the blurred-preview assertion in
    `scripts/screens/carousel.mjs`; the step lists every use it removed. The public exports `previewStyle` and `Image.placeholder`,
    and the manifest's `blur`, are removed in 0.19.13's one contract raise (the 1.0 contract settlement spec, section 1), not before.
11. **A box for every image.** The frame needs a size: the image's own (`width` and `height`) or the part's CSS (item 1). `morpheme images`
    records the size of SVG and GIF uploads too (widening `isImage` in `scripts/responsive-images.mjs` for the size only: no smaller copies,
    blur or share image for them). An image with no known size (another site's address in the text) is drawn without a frame and gets no
    skeleton. A `check:screens` unit fails, on the built demo, any image drawn by a theme or an app view outside a frame (the Lightbox's
    images excepted, by name) and any frame whose drawn box is zero, naming the page and the image.
12. **Themes and apps (0.19.13).** The 1.0 contract makes themes and apps draw their images through the CMS's image component, so every
    image on every site loads the same way. D24 (`docs/app-contract.md`) adds its public specifiers (`@morphemecms/cms/theme/components/Img`
    for views and its `.astro` for layouts, both added to `lib/public-imports.mjs`) and, for a `script.ts` or page script that makes images
    at run time, the frame's markup and classes (`.mo-image-frame`, `.mo-is-loading`, `.mo-is-loaded`, `.mo-is-failed`). The theme contract
    (skill `theme`, *It must*) names the component and says that a rule on an image class now styles the frame. The unit of item 11 runs on
    every theme and app the check builds. For an app's block or script that loads its own content after the page has appeared, D24 also
    names `SkeletonLoader` and `SkeletonRegion` (already public) and, for `script.ts` and page scripts, `.mo-skeleton`,
    `.mo-skeleton-region`, `.mo-is-loading` and `.mo-is-loaded`; using them is a must for such content, checked by review of the app in the
    store. That spec is approved; this addition gets a changes-only review.

## 4. Where

- 0.19.9 batch 12, after the editor's lists step and start screen step: steps 1 to 3 of section 5. Each changes what site owners see
  and has its release note (skill `release-notes`).
- 0.19.13: step 4, inside the 1.0 contract settlement work.

## 5. Steps (one pull request each)

1. **The frame, the script and the styles** (section 3, items 1 to 8): `lib/imageLoading.mjs` with unit tests, the build step, the
   styles and their critical-CSS list, every image of item 1 through the component and the `> img` rules moved to the frame, the
   preview's call, one transparent PNG added to the demo's image grid page and a photo added to one demo testimonial.
2. **The blurred preview stops and every image has a box** (items 10 and 11).
3. **The video player** (item 9).
4. **0.19.13:** item 12 and the removal of the public exports and the manifest's `blur` (item 10).

## 6. Tests

Run on the Preview of each step's pull request with Playwright and Chromium. "Slow" means network throttling by CDP at 400 kbit/s
down, 400 kbit/s up and 400 ms latency, cache disabled. "Nothing moves" means Cumulative Layout Shift 0 for the page.

1. **An image loads under the skeleton**
   Where: `/blocks/image-grid/`, phone 390 and computer 1280, light and dark
   Do: open the page slow
   Expect: each image's frame shows the skeleton in the image's own size and corners; one band of light moves across all frames
   together from the top left to the bottom right (two loading frames' pulse animations have the same `getComputedTiming().progress`,
   within one frame); each image fades in on top when it arrives; nothing moves
   Source: section 3, items 1, 2 and 5; M3 transition patterns, *Skeleton loaders*
2. **No skeleton when it is fast**
   Where: `/blocks/image-grid/`, computer 1280
   Do: open the page once without throttling to fill the cache, then reload it 5 times
   Expect: on the reloads no frame ever gets `.mo-is-loading` (a `MutationObserver` installed with `addInitScript`, before the
   page's own script, records none); the images draw at once
   Source: section 3, item 3; section 1
3. **A lazy image on a fast connection**
   Where: `/blocks/image-grid/`, phone 390
   Do: open the page without throttling and with the cache disabled, scroll slowly to the bottom
   Expect: no image whose file arrived within 200 ms of coming into view gets `.mo-is-loading` (QA's `IntersectionObserver`, installed
   with `addInitScript`, gives the time it came into view; its resource timing gives `responseEnd`)
   Source: section 3, item 3
4. **Every image kind**
   Where: `/`, `/blocks/cards/`, `/blocks/carousel/`, `/blocks/video/` (the still image), `/blocks/testimonials/` (the photo added in
   step 1), `/about/` (an image in the text), `/build-a-page-from-blocks/`, a page with a video in its text and a section with a
   background image (named by the developer in step 1); phone 390
   Do: open each slow
   Expect: as test 1 on every image; no blurred image anywhere
   Source: section 3, items 1, 2 and 10
5. **A transparent image**
   Where: `/blocks/image-grid/` (its transparent PNG, added in step 1), computer 1280
   Do: open it slow and wait until it has loaded
   Expect: after it has loaded, nothing of the skeleton shows through its transparent parts
   Source: section 3, item 2
6. **A failed image**
   Where: `/blocks/image-grid/`, computer 1280
   Do: abort one image's request with `page.route`, open the page slow
   Expect: that frame gets `.mo-is-failed`, stops pulsing, keeps its size and shows the broken-image mark and the image's alt text; the
   others load as in test 1
   Source: section 3, item 2
7. **The moving image**
   Where: `/blocks/cards/`, the card *Cropped to fit*, which opens `/blocks/cards/photo/` with the same image first; phone 390
   Do: open slow, wait until the card's image has loaded, press the card
   Expect: the card's image moves into the page's first image without a skeleton or a second fade at any point
   Source: section 3, item 4
8. **Without scripts**
   Where: `/blocks/image-grid/`, computer 1280
   Do: turn JavaScript off, open the page slow
   Expect: the images draw as they arrive, with no skeleton and nothing hidden
   Source: section 3, item 6
9. **Reduced motion**
   Where: `/blocks/image-grid/`, phone 390
   Do: emulate `prefers-reduced-motion: reduce`, open the page slow
   Expect: the skeleton stands still (no moving band); the images still fade in as the transitions plan says for reduced motion
   Source: section 3, item 2; `docs/superpowers/plans/2026-12-01-page-transitions.md`
10. **The editor's page preview**
    Where: `/editor/#src/content/pages/blocks-image-grid.md`, then Preview, computer 1280
    Do: open it slow
    Expect: the preview's images load under the skeleton and fade in, as on the site
    Source: section 3, item 7
11. **The video player**
    Where: `/blocks/video/`, phone 390
    Do: open slow, press the play button on a video
    Expect: the player's box keeps the still image's size and shows the skeleton until the player has loaded, then the player fades
    in. If the video's host is refused from QA's browser, the test is reported blocked, not failed
    Source: section 3, item 9
12. **A box for every image**
    Where: the pull request's `check` job (the `check:screens` unit of item 11)
    Do: read the unit's output
    Expect: it passes on the demo; a scratch change that draws one image in a view without the component makes it fail, naming the
    page and the image (the developer shows this in the pull request)
    Source: section 3, item 11
13. **The first screen is not held back**
    Where: `/` (its first image, `demo/src/content/pages/home.md`), phone 390
    Do: open it slow; read the Largest Contentful Paint entry, the first image's resource timing and, if the largest element is not
    that image, the image's own `load` time
    Expect: the image is shown (Largest Contentful Paint's `renderTime`, or its `load`) no later than its `responseEnd` plus the fast
    effects spring's duration plus one frame; Cumulative Layout Shift 0
    Source: section 3, item 6; Modern Web Guidance

The tests of item 12 (a second theme and an app drawing images) run with 0.19.13's contract steps and in `morpheme-apps`.

## 7. Open questions

None.
