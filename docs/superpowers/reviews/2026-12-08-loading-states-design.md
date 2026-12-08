# Review: Loading states on every site (`docs/superpowers/specs/2026-12-08-loading-states-design.md`)

**Adoption** (Architect (23), 8 Dec 2026). Round 1: B1 adopted by option (b), as the owner chose ("B"), with the contract rule that themes and apps draw images through the CMS's image component (section 3, items 1 and 12); M1 to M7 adopted; nits 1 to 3 and 5 to 11 adopted, nit 4 answered (only images near the view load, so only those pulse). Round 2: all six majors, the four test fixes and the six nits adopted. Round 3: both majors, the test fix and the six nits adopted. Round 4: R4-M1 and both nits adopted. The spec's final text is revision 5.

## Round 1 (8 Dec 2026, the draft)

Reviewer: review session started by Architect (23), 8 Dec 2026. Using material-3, theme, qa (section 2).

**Method.** The EGM install (`claude plugin marketplace add google/elephant-goldfish-model`) was refused by this session's permission
classifier, so I reviewed by hand using the same stages 5 to 9 (claims against code, design soundness, CMS-wide fit, testability,
consolidation). Code was read on `origin/feature/0.19.9` (748ee265), #1590 (`origin/skeleton-loader-0-19-9`, e5df1930),
`origin/feature/0.19.10` (settlement spec) and `morpheme-apps` (main, shallow clone, read only). I read the M3 pages with Playwright on
8 Dec 2026. Every quote in §1 is exact (transition-patterns: lines "Skeleton loaders are UI abstractions …", "… moves down to the
bottom right.", "Once content is loaded, it quickly fades in on top of the skeleton loader."; loading-indicator and
progress-indicators guidelines: "Instant (under 200ms) No indicator", "Short (between 200ms and 5s)"). I also tested one claim in
Chromium: listeners that the parent page adds to an `<img>` inside a `sandbox="allow-same-origin"` frame do fire, so item 4's call on
the preview frame works.

**Totals, round 1:** 1 blocker, 7 majors, 11 nits, 1 owner question. Owner, 8 Dec 2026, on question 1: "B".

---

### Blocker

#### B1. No working way is named to draw a skeleton under any `<img>` and fade the image in on top

Item 1 asks for three things together: a skeleton in the image's own box, the image fading in on top of it, and no class or markup
from the theme. Item 3 adds that a shown image is never hidden. The spec does not say how, and the obvious ways each break one of
them:

- `<img>` is a replaced element: it has no `::before` or `::after`. The only layer under its pixels is its own background, and
  `opacity` on the `<img>` fades that background too. To fade the image in on top, something else must be underneath it: a wrapper or
  sibling element. A script that inserts one after the build changes the DOM that themes' and apps' CSS selects (`>` child selectors,
  `:first-child`, grid and flex children, `<picture> > img`; an element inside `<picture>` breaks source selection). The CMS already
  wraps cut images in `span.mo-site-picture__crop` (`site/images.mjs:139-145`), with styles that depend on that structure.
- #1590's rules cannot be put on an `<img>` as they are. `.mo-skeleton` sets `display: block`, and `.mo-is-rectangle` sets
  `inline-size: 100%`, `block-size: var(--mo-comp-skeleton-rectangle-height)` (8rem) and the medium corner
  (`theme/styles/ui/skeleton.css:13-27`, `tokens/ui/comp/skeleton.css:17-18`). That overrides the image's size and corners, against
  "the image's own size and corners".
- The pulse runs only under `.mo-skeleton-region.mo-is-loading` (`skeleton.css:62-76`), and each region runs its own `animation`.
  Images marked at different moments therefore get separate bands, so test 1's "one band of light moves across the page" fails. §2's
  "One pulse for the whole page" is true of the gradient's position, which is fixed to the window, but not of its timing.
- At 200 ms on a real connection, an image can already have drawn part of itself (progressive decoding). Hiding it then for the fade
  makes a visible image disappear. Item 3 only promises nothing is hidden *before the script runs*.

**Fix.** The spec names the mechanism, and the new rules use only the colour and pulse tokens, never `.mo-is-rectangle`. Two
designs work without a DOM change made after the build:

- (a) **The skeleton is the `<img>`'s own background** (an attribute such as `data-mo-loading`: the container colour plus the pulse
  gradient, no size or corner rules). The image draws over it as its data arrives, nothing is hidden, and the background is removed on
  `load`/`error`. This works on every `<img>` of every theme and app. A transparent image never shows the skeleton once loaded. What
  it gives up is M3's "fades in": an opaque image covers the skeleton without a fade. That is a deviation (owner question 1).
- (b) **The CMS draws a frame around the images it draws itself** (`Img.astro`, `Img.tsx`, the Markdown images, Material's views,
  Person, Testimonials), with the skeleton on the frame's `::before` and the image fading in over it. Images a theme's own `View.tsx`
  or an app draws get (a). This meets M3 wherever the CMS draws the image, but it has two behaviours and changes the markup of
  Material's views.

In both, the pulse must be one clock for the page: either one animation on the root while any image is loading, or every element's
animation started at the same phase (`animation-delay` = −(`document.timeline.currentTime` mod duration)). Test 1 then holds.

---

### Majors

#### M1. "200 ms after the page is shown" is wrong for lazy images, images added later and `srcset` switches

Most site images are lazy: `Img.astro:21,35` (default `loading = 'lazy'`), the Markdown images after the first
(`site/images.mjs:131`), `Person.tsx:16`, `testimonials/Testimonial.tsx:116` and the video still (`video/View.tsx:33`). A lazy image
starts loading only when it is scrolled near, long after 200 ms. By item 2's rule it is then "still loading 200 ms after the page is
shown" from its first byte, so it flashes the skeleton and fades in on a fast connection too. Two more cases are not covered:

- Images added after the first run: carousel and Lightbox, app scripts, a React island, and the video still whose `onError` swaps the
  `src` (`video/View.tsx:17-21`).
- A `srcset` candidate change on rotate or resize. `complete` becomes false while the browser keeps showing the old candidate, so
  re-marking it would hide a visible image.

**Fix.** Each image gets its own 200 ms clock, which starts when its request starts. For a lazy image that is when it enters the
browser's lazy-load margin (IntersectionObserver), or read the `startTime` from resource timing. Watch added images with a
MutationObserver on the root. Mark an image at most once, only before its first pixel; never again on a `currentSrc` change. Add
test: "Scroll to a lazy image with no throttling: no skeleton, no fade."

#### M2. The card-to-page transition's image (`#mo-hero`) would vanish mid-transition

A card's image morphs into the new page's first image, `#mo-hero`, on the slow spatial spring (`theme/ui/transitions.ts:116-122`;
`Base.astro:154-155`, `<link rel="expect" href="#mo-hero" blocking="render">`; transitions plan line 56). The new page's hero is
usually a larger `srcset` candidate that is not cached. At 200 ms, which is during or just after the morph, the script would put the
skeleton on it and fade it in again. The image the visitor just watched move would disappear.

**Fix.** Never mark an element that has a `view-transition-name`. Start the clocks after the reveal's
`viewTransition.finished` (`pagereveal`), or never mark `#mo-hero` when a transition named it. Add test: "/blog/ → a post card,
slow, normal motion: the image moves into the page and does not disappear or pulse after it lands."

#### M3. Tying the script to the critical-CSS step drops it on some pages, and its wiring is not said

- `withCriticalCss` returns `undefined` and leaves the page untouched in several cases: no extractor (beasties missing,
  `criticalCss.mjs:77`), no stylesheet link, a sheet it cannot read, CSS that contains `</style`, or no `</head>`
  (`lib/criticalCss.mjs:42-53`). "In the same step as `lib/criticalCss.mjs`" means those pages get no image script.
- The step writes its script before `</head>` (`criticalCss.mjs:62`). At that point no `<img>` exists yet.
- "Adds a short call to it": the function's code must reach the page somehow, either inlined whole and allowed by hash, or as a file
  in `dist/` allowed as `'self'`. The spec says neither.
- Item 5's "kept like the `@font-face` rules": `neededAtRules` keeps only `@font-face` and the `@keyframes` that a kept rule names
  (`criticalCss.mjs:31-37`). The pulse also needs `@property --mo-comp-skeleton-pulse-position` (`tokens/ui/comp/skeleton.css:4-8`).
  Without it the band position is not animatable and jumps. It also needs the `--mo-comp-skeleton-*` tokens and the
  reduced-motion `@media` wrapper, which the regex does not match because it is nested.

**Fix.** Use an integration of its own (`imageLoading()` in `astro.mjs`, before `csp()`) that runs on every built page whatever
critical CSS did. Write one inline script at the end of `<body>`, allowed by hash, or a `defer` file from `dist/`. List exactly what the
critical CSS keeps whole (the rules, `@property`, `@keyframes`, the tokens), with a unit test in `lib/criticalCss.test.mjs`.

#### M4. The size check (item 8) would fail sites because of their writers' content, and it cannot see `aspect-ratio`

`responsive()` gives `width`/`height` only for webp, jpeg and png in the manifest (`scripts/responsive-images.mjs:82`,
`site/images.mjs:68-73`). An SVG or GIF upload, or an image from another address in a page's text, has no size. A check that fails
"a built page's `<img>` without a size" would then fail a site because of its writer's text, not its theme (first users first).
"Or an `aspect-ratio`" is CSS: a check of the built HTML cannot see it, only a browser check can. The spec also says nothing about
what an unsized image does at load time.

**Fix.** `morpheme images` records a size for SVG (`viewBox`) and GIF too. The check runs in a browser (a `check:screens` unit) and
fails only on markup a theme or app draws, not on writer content. An image with no box gets no skeleton and draws as today. Say this
in item 2.

#### M5. The video player's swap is in Material's layout, not in `theme/blocks/video/`

The click that puts the player in place is `theme/layouts/Base.astro:280-292` (`a[data-video]` → `link.replaceWith(iframe)`). It
serves the Video block and the videos in the Markdown text (`lib/video.mjs`). §2's own argument applies here: a theme may replace the
layouts (`site/theme.mjs:56-60`; `PageLayout.astro:13` imports `@theme/layouts/Base.astro`). Item 6's place, `theme/blocks/video/`,
does not hold the swap. "The box keeps its size" is also untrue as written, because the facade link is removed and the `<iframe>` has a
box of its own.

**Fix.** Item 6 lives in the CMS's post-build script, next to the images. Move the swap there in the same step, so it runs whatever the
layout. The iframe takes the facade's box (`aspect-ratio` from the facade) and shows the skeleton until its `load`. Note in test 10
that the player's host must be reachable from QA's browser.

#### M6. Removing `previewStyle` and `Image.placeholder` changes a public module; the spec must place it in the one raise

`@morphemecms/cms/src/standard/view` is a public import (`lib/public-imports.mjs:9`). It exports `previewStyle` and the `placeholder`
field of `Image` (`src/standard/view.tsx:78-89`). Item 7 removes both in 0.19.9. The approved settlement spec raises
`THEME_API`/`APP_API` once, in 0.19.13 (`feature/0.19.10`, settlement spec §1 item 4). I checked `morpheme-apps`: Venus is CSS only
(`themes/venus/styles/*`), and no app reads `previewStyle` or the image `placeholder`. So nothing breaks, and item 7's "the themes in
`morpheme-apps` that read `placeholder` are changed in their own repository" describes nothing.

**Fix.** Drop that sentence. Add: "No theme or app uses them (checked 8 Dec 2026); the removal is listed in 0.19.13's one raise and in
`docs/app-contract.md`." No raise happens in 0.19.9, which keeps the owner's "One raise".

#### M7. Seven of the 12 tests cannot be run as written on a Preview (qa §2, §4.3)

- **Tests 1, 2, 6, 7, 8:** `/blocks/imagegrid/` does not exist. The page is `/blocks/image-grid/`
  (`demo/src/content/pages/blocks-image-grid.md:4`).
- **Test 3:** gives no address for "a page with an image in its text" (`/about/`, `about.md:12`) or "a blog post with a cover image"
  (`/build-a-page-from-blocks/`, whose `image:` front matter sets it).
- **Test 4:** the site's logo is a CSS mask, not an `<img>` (`theme/components/Logo.astro:4`), and the demo has no transparent PNG or
  SVG upload (only `.webp` under `demo/public/images/uploads/`). The test is blocked. Step 1 should add a transparent PNG to a named demo
  page.
- **Test 8:** a pull request's Preview runs Material only. The demo has no `src/themes/`, and Venus cannot be installed there.
  Move the test to 0.19.16 (*Venus and the apps*) or to `morpheme-apps`' `npm run check` against `next`.
- **Test 9:** `/editor/#src/content/pages/` is not a page. Use `/editor/#src/content/pages/blocks-image-grid.md` and the *Preview*
  button.
- **Test 11:** `check:themes` is not in the `check` job (`.github/workflows/check.yml` has no such step; skill `checks:171` runs it by
  hand in `.morpheme/demo/site/`), and this repository installs Material only. "Names every installed theme" therefore cannot be read
  from the job. Put the check in a job that runs (a `check:screens` unit) and expect "Material".
- **Test 12:** "before and after the step" needs a second Preview, while QA tests only the pull request's Preview and never
  `morpheme-demo` (qa §4.3). Lighthouse's run-to-run spread also makes "no worse" a coin toss. Replace it with: on the one Preview,
  throttled, the LCP entry's `renderTime` minus the LCP image's `responseEnd` is at most the fast effects spring's duration plus one
  frame, and CLS is 0 (PerformanceObserver).
- **Also:**
  - Test 2: the first open without throttling fetches every image from Cloudflare and can pass 200 ms, so a skeleton there is
    correct. Load once to warm the cache, then reload 5 times; expect that no image ever gets the loading attribute (a
    MutationObserver), measured rather than "seen".
  - "Slow 3G" is not a preset name in current Chrome, and QA uses Playwright: give the CDP numbers
    (`Network.emulateNetworkConditions`: latency and download).
  - Test 1's "nothing on the page moves" becomes "CLS 0".
  - Test 5 becomes "`page.route(<image>, r => r.abort())`".
- **Missing tests:** a lazy image scrolled into view fast (M1), the card-to-page transition (M2), and an image without a size (M4).

---

### Nits

1. §2's list of blurred-preview users misses `theme/components/Img.tsx:35`, `theme/components/PopupView.tsx:35`,
   `theme/blocks/cards/LinkCards.tsx:36,70`, `defaults/standard.ts:166` and the `blur` field written to
   `src/data/image-manifest.json` (`scripts/responsive-images.mjs:124-125,153`). Item 7's `git grep` catches them; fix the list.
2. §2 "One pulse for the whole page": say it is the gradient's position. The timing is per region (`skeleton.css:74-76`; see B1).
3. iOS Safari has, as far as I know, never honoured `background-attachment: fixed` (it treats it as `scroll`). On iPhones each
   placeholder would then show its own slice of the band. This is #1590's design, so check it on a device before it reaches every
   site.
4. The pulse repaints every loading image on every frame: a registered custom property in a fixed background-image, on the main
   thread. That cost lands on the slow phones this design is for. A test or a cap (pulse only images in view) would cover it.
5. Item 9: `SkeletonLoader` and `SkeletonRegion` are already exported from `@morphemecms/cms/src/ui` (#1590 `src/ui.tsx:2909-2912`),
   which is a public import (`lib/public-imports.mjs:53`). So D24 needs a documentation line only, with no new specifier and no raise.
   For a `script.ts`, also name `.mo-skeleton-region` and `.mo-is-loading`/`.mo-is-loaded`: `.mo-skeleton` alone does not pulse.
   Also say how the rule "an app … shows the skeleton too" is held: is it guidance, or a must, and what checks it?
6. Item 2, a failed image: say whether the browser's broken-image mark and `alt` text show, or the box stays empty.
7. §0/§4 describe batch 12 as "the lists' step and the start screen's step". The 0.19.9 plan has steps 1 to 4 (theme, Pages, Posts,
   Media) and no start screen (`plans/2026-12-02-0-19-9.md:8,52,136`). Say that this spec adds steps to that plan, and which.
8. Steps 1 to 3 change what site owners see, so each owes a release note (skill `release-notes`). Say so in §5.
9. Name where the 200 ms lives: one constant in `lib/imageLoading.mjs` that cites M3's loading-indicator page. Say it is the CMS's,
   not a theme's.
10. §1: M3 prints the 200 ms table for loading and progress indicators, not for skeletons. Write "applied by us to the skeleton"
    so the inference is visible. The quotes themselves are exact.
11. Test 10: the player's host (`youtube-nocookie.com`, `player.vimeo.com`) may be refused from QA's container. Name a fallback
    or accept `blocked`.

---

### Questions for the owner

1. **Image fade.** M3 says that once an image has loaded it "quickly fades in on top of the skeleton loader". For an `<img>` that a
   theme or an app draws, that needs an extra layer under the image, which the CMS can only add by changing the theme's markup. Should
   the CMS (a) use the image's own background as the skeleton, so the image draws over it as it arrives with no fade, on every site
   and every image (a deviation from M3's fade, recorded in `docs/material-deviations.md`)? Or (b) put a frame around the images the
   CMS draws itself, which fade in as M3 prints, with (a) only for images a theme or app draws itself? Recommendation: (a), one
   behaviour on every site, with nothing for a theme or app maker to do.

---

## Round 2 (8 Dec 2026, revision 2, changes only)

**Method.** I reviewed only what changed, by the same rules. Code was read on `origin/feature/0.19.9` (748ee265) and #1590
(e5df1930); Venus on `morpheme-apps` main. The owner chose "B" on round 1's question 1, so this round takes the frame as fixed and
checks that it can be built and tested as written.

**Round 1, resolved:**

- B1: by (b) plus the contract rule.
- M3: own build step, the critical-CSS list.
- M5: the swap moves into the CMS script.
- M6: the exports go in 0.19.13's raise; the `morpheme-apps` sentence is dropped.
- M4: sizes for SVG and GIF; a browser unit on theme and app views; nothing for an unsized image.
- Most of M7: addresses, the transparent PNG, CDP numbers, CLS 0, `page.route`, the editor address, the `check:screens` unit, the
  LCP test on one Preview.
- Nits 1, 2, 3, 5, 6, 7, 8, 9, 10, 11.
- Nit 4 answered (only lazy images near the view load).

**Round 1, partly open:** M1 (how the clock starts, R2-M6) and M2 (what is excluded, R2-M3).

**Totals, round 2:** 0 blockers, 6 majors, 4 test fixes, 6 nits, no owner question.

### Majors

#### R2-M1. The spec does not say where the image's class, styles and attributes go once the frame wraps it

Material's CSS sizes and places images by their direct parent:

- `.mo-card__media-slot > img` (width and height 100%, `object-fit: cover`; `theme/styles/ui/card.css:122-128`).
- `.mo-site-picture__crop > img` (absolute, with the inline cut style; `theme/styles/base.css:244-251`).
- `<picture> > img` in the prose (`theme/styles/prose.css:311`).
- `.mo-editor-section-picture > img` (`src/editor.css:327`).

Sizing also comes from the image's own class: `.mo-text-section__image` is absolute, inset 0, filling the section
(`theme/styles/blocks/text-section.css:58-64`, drawn by `Img` in `theme/components/RichText.astro:43-48`), and
`> :not(.mo-text-section__image)` (`text-section.css:82`) assumes it is a direct child. Corners sit on the container (crop, card media)
or on the image's class. A theme's rules on Material's image classes (Venus `blog.css:61`, a descendant selector) then style the
image, not the frame. "A frame of the image's own size and corners" is not reachable until the spec says which element carries what.

**Fix.** Say it in item 1:

- The frame takes the image's class, its `width`/`height` (as `aspect-ratio`) and the layout part of its inline style (the cut box).
- The image inside fills the frame (`inline-size: 100%; block-size: 100%; object-fit` from the frame).
- `id="mo-hero"`, `data-mo-hero`, `alt` and the `srcset` stay on the `<img>`.
- Step 1 changes every `> img` rule in `theme/` and `src/` (the list above), with a `git grep` in its pull request.
- The theme skill (0.19.13) says that a rule on Material's image class now styles the frame.

#### R2-M2. More images are drawn outside the component than item 1 names, and item 11's unit would fail on them

Raw `<img>` that do not go through `Img.tsx`/`Img.astro`:

- The theme's UI parts `theme/ui/Avatar.tsx:22`, `theme/ui/Chip.tsx:68` and `theme/ui/List.tsx:313`, which apps and the editor use
  through `@morphemecms/cms/src/ui`.
- The still image of a video in the text, `lib/video.mjs:30`.
- The editor preview's section image, `src/pagePreview.tsx:233`. The site draws the same image with `Img` (`RichText.astro:43`), so
  the preview would not look like the site.

Item 1 names only "Material's views, Person and Testimonials" and the Markdown images. Item 11's unit fails "any image drawn by a theme
… outside a frame", so it fails on these.

**Fix.** Item 1 lists these five and draws them through the component, so there is one rule and the preview matches the site. If any
stays outside, the unit's exclusion names it.

#### R2-M3. Item 4 excludes every linked card image, and the end-of-body script can miss `pagereveal`

`data-mo-hero` is on the image of every card and carousel slide that has a link (`theme/blocks/cards/LinkCards.tsx:69`,
`theme/blocks/carousel/View.tsx:81`). It marks a *possible* move, not one in progress. "Never marked" therefore means no linked card
ever shows the skeleton: the three cards on `/` (`demo/src/content/pages/home.md:32`) and *Cropped to fit* on `/blocks/cards/`. Test
4's "as test 1 on every image" fails on them.

Separately, `pagereveal` fires before the first render. A script at the end of `<body>` can run after it, because rendering may start
before the parser reaches the end; `<link rel="expect" … blocking="render">` holds it only until `#mo-hero` is parsed
(`theme/layouts/Base.astro:155`). The listener that sees it today is in Base.astro's head (`theme/ui/transitions.ts:232`), which a
theme's own layout may not include.

**Fix.** Exclude only an element that has a `view-transition-name` while a transition runs (the arriving `#mo-hero`). The build step
also adds a one-line head script, allowed by hash, that keeps `pagereveal`'s `viewTransition` for the body script to wait on.

#### R2-M4. One animation on the page's root recalculates the whole page's style on every frame

`--mo-comp-skeleton-pulse-position` is registered with `inherits: true` (#1590 `theme/styles/tokens/ui/comp/skeleton.css:4-8`).
Animating it on the root changes an inherited value on every element, so the browser recomputes style for the whole document on every
frame while any image loads. That happens on a slow phone, during the page's own load: the case this design is for.

**Fix.** Keep the animation on each loading frame (and on #1590's regions) and put them in phase. When the script marks a frame it sets
`animation-delay: calc(-1 * <elapsed>)`, where elapsed is `document.timeline.currentTime` modulo the duration, read once per page. All
bands then stand at the same place, which keeps item 5's "one band" and test 1, without recalculating the whole page.

#### R2-M5. The contract rule of item 12 has no import to name

`lib/public-imports.mjs` has no `theme/` specifier, so `Img.tsx` and `Img.astro` cannot be named in `docs/app-contract.md`'s public
list (`check:imports` keeps the two the same). A `script.ts` or page script that makes images at run time cannot use a component at
all.

**Fix.** D24 adds the specifiers, which is additive (e.g. `@morphemecms/cms/theme/components/Img` and its `.astro`, or a re-export from
`src/ui`). For scripts, it names the frame's markup and classes. Name the frame's class in item 1 for this; it is needed by tests 2
and 6 too.

#### R2-M6. "200 ms after its own request started" cannot be read by the page

A page cannot see when a lazy image's request starts. Resource-timing entries appear only after the response ends, and the browser's
lazy-load margin is not exposed. Item 3 cannot be built as written.

**Fix.** Start each clock when the image first comes into view (IntersectionObserver, `rootMargin: 0`); for an image already in view
when the script runs, start it then. That is also when the visitor starts to wait.

### Test fixes

1. **Test 4:** the demo's Testimonials have no photos (`blocks-testimonials.md` has no image), so `/blocks/testimonials/` shows
   nothing to test. Step 1 adds a photo to one testimonial. Add the video still in the text (`lib/video.mjs`, R2-M2) and a section's
   background image.
2. **Test 7:** `/blocks/cards/` has no card that opens a post. Its card *Cropped to fit* opens the page `/blocks/cards/photo/`, whose
   first image is the same (`blocks-cards.md:35`, `cards-photo.md:9`). Name that card.
3. **Test 3:** without throttling, a lazy image from Cloudflare can still take more than 200 ms after it nears the view, and then a
   skeleton is correct. Write Expect as the rule: "no image whose file arrived within 200 ms of coming into view is marked".
4. **Tests 2 and 6:** they read "the loading class" of "the frame", which the spec never names (R2-M5). Name both. Test 1's "one band
   … together" becomes measurable as "two frames' animations have the same `currentTime`" (R2-M4).

### Nits

1. Item 5's iOS clause cannot be checked on a Preview with Chromium. Say who checks it (the developer on a device, with a screenshot in
   the pull request).
2. Item 9: a video with no still image (`theme/blocks/video/View.tsx:23,26`) has no still to take a ratio from. Name the box's ratio.
3. §2: `defaults/standard.ts` fills `placeholder`, it does not draw it.
4. Item 11: recording SVG and GIF sizes means widening `isImage` (`scripts/responsive-images.mjs:82`) without making webp sizes, a
   blur or a share image for them. Say so.
5. §0 changes the 0.19.9 plan (one lists step in place of steps 2 to 4). `plans/2026-12-02-0-19-9.md:136` needs that line.
6. Test 13: on `/` at 390 the Largest Contentful Paint may be text. Name the image (`home.md:18`) and read that image's own paint if it
   is not the largest element.

---

## Round 3 (8 Dec 2026, revision 3, changes only)

**Method.** I reviewed only the changed parts, by the same rules, on `origin/feature/0.19.9` (748ee265).

**Round 2:** all six majors, the four test fixes and the six nits are adopted as written. Two places still conflict with the code, and
one test fix I gave in round 2 was wrong.

**Totals, round 3:** 0 blockers, 2 majors, 1 test fix, 6 nits, no owner question.

### Majors

#### R3-M1. Avatar, Chip and List have no known size, so items 1 and 11 contradict each other on them

Item 1 draws the theme's `Avatar`, `Chip` and `List` images through the component. Item 11 draws "an image with no known size"
without a frame, and its unit fails "any image drawn by a theme … outside a frame, and any frame with no size". None of the three passes
a size:

- `theme/ui/Avatar.tsx:22`: `src` and `alt` only.
- `theme/ui/Chip.tsx:68`: an `avatar` address only.
- `theme/ui/List.tsx:313`: `src` and `alt` only.

Their size comes from the part's CSS (the avatar size token and the list item's slot). Read one way, they get no frame and the unit
fails on Material's own parts; read the other way, they get a frame with no size.

**Fix.** In item 11, a size counts as known when it comes from the image (`width`/`height`) or from the part's own CSS. The component
takes an option for a part sized by its tokens: a frame with no `aspect-ratio`. The unit checks the frame's drawn box (not zero) rather
than attributes.

#### R3-M2. The Lightbox's images and its own transition are not covered

The Lightbox makes its images in a script (`theme/ui/lightboxControl.ts:511-516`, `img.className = 'mo-lightbox__image'`). Its code
finds an image by that class:

- the zoom, `.mo-lightbox__image[data-zoomed]` (`:131`; `lightbox.css:95,102`);
- the moving image of its container transform, `heroOf` (`:534`; `transitions.css:67`);
- taps, `closest('.mo-lightbox__image')` (`:617`).

It also already waits for a loading image before drawing the dialog (`:536-537`).

Item 3 names the Lightbox among the images "watched the same way", but no item says whether it makes a frame. If it does by item 12's
markup, its class moves to the frame and the zoom, the transform and the taps break. If it does not, it gets no skeleton. Item 4 also
covers only the page's arrival transition. The Lightbox's open and close is a same-document view transition, so its image would be
marked at 200 ms during the morph.

**Fix.**

- Item 3 says what the Lightbox does: either it keeps its own wait and makes no frame (and the item 11 unit excludes it by name), or it
  makes the frame and step 1 moves its class-based code (the lines above) to the frame.
- Item 4 becomes: no image is marked while any view transition runs (`document.documentElement.matches(':active-view-transition')`),
  and an element with a computed `view-transition-name` other than `none` is never marked. That covers the page's arrival, the
  Lightbox and the editor alike.

### Test fix

1. **Test 1** ("two loading frames' pulse animations have the same `currentTime`"): my round-2 suggestion was wrong. With a negative
   `animation-delay` set per frame, two animations that started at different moments have different `Animation.currentTime` (it
   counts from each one's start) while their place in the cycle is the same. Compare `animation.effect.getComputedTiming().progress`
   (equal within one frame), or the computed `--mo-comp-skeleton-pulse-position` of the two frames.

### Nits

1. Item 1, the cut box: say that for a cut image the crop box (`span.mo-site-picture__crop`) *is* the frame, one element. The image's
   cut style stays on the `<img>`: a width in percent and a `translate` of the box (`lib/crop.mjs:72-84`; `cutStyle` on the
   carousel's and the cards' `<img>`, `theme/blocks/carousel/View.tsx:72`). The frame keeps `position: relative; overflow: clip`.
2. Item 1: a `<picture>` written in a page's text (`theme/styles/prose.css:311`, `<picture> > img`) stops using its sources if a frame
   sits inside it. In that case the frame wraps the `<picture>`.
3. Item 1: `lib/video.mjs:30`, the Markdown plugin (`site/images.mjs`) and `src/pagePreview.tsx:233` make HTML as text, not through a
   component. Say that one function makes the frame's markup and that `Img.tsx`, `Img.astro` and these three all use it.
4. Item 1 names the attributes that stay on the `<img>`. Say *every other* attribute and handler stays there too, for example the
   carousel's `onLoad` (`carousel/View.tsx:82`, `onSize(e.currentTarget)`) and the video still's `onError` (`video/View.tsx:36`).
5. Item 5 changes #1590's regions, and #1590 is still open in batch 12. Say whether #1590 takes the phase now or step 1 of this
   spec changes it.
6. Tests 2 and 3: say that QA's `MutationObserver` and `IntersectionObserver` are installed with `addInitScript`, before the page's
   own script runs. For test 3, say the measure: the time the image came into view (QA's observer) against its `responseEnd`.

---

## Round 4 (8 Dec 2026, revision 4, changes only)

**Method.** I reviewed only the changed items, by the same rules, on `origin/feature/0.19.9` (d117a0ab). I confirmed the claim that
#1590 is merged: d117a0ab, *Theme: skeleton loader (0.19.9 batch 12, step 1) (#1590)*.

**Round 3:** both majors, the test fix and the six nits are adopted as written.

**Totals, round 4:** 0 blockers, 1 major, 2 nits, no owner question.

### Major

#### R4-M1. The check in item 4 throws in a browser that does not know `:active-view-transition`

`element.matches()` throws a `SyntaxError` for a selector the browser does not support. Item 4 asks for exactly that call, so in such a
browser the script stops when it marks its first image. Any frame it has already given `.mo-is-loading` would then keep its image
hidden, which breaks item 6 ("if the script fails, every image draws as it arrives"). Item 4 also does not say what happens to an image
whose 200 ms pass while a transition runs: is it never marked, or checked again when the transition ends?

**Fix.**

- Read the support once: `CSS.supports('selector(:active-view-transition)')`. Without it, treat it as no transition running (the
  `view-transition-name` check still applies).
- Mark an image and attach its `load` and `error` listeners in one step, so a later error never leaves a frame hidden.
- Say that an image skipped during a transition is checked again when the transition ends, under the same rule (still before its
  first pixel), or that it is never marked. Either is fine; the spec picks one, and a unit test in `lib/imageLoading.mjs` covers it.

### Nits

1. Item 3 still names the Lightbox among the images "watched the same way". Item 1 now gives it no frame and item 11 excepts it, so
   drop it from item 3.
2. Item 1: for a cut image the crop box is the frame and also takes the image's class. Say that the frame then has both classes
   (`mo-site-picture__crop` and the image's), so step 1's `git grep` list covers the crop rules too (`theme/styles/base.css:237-251`).

With R4-M1 fixed, I have no further findings on this spec.
