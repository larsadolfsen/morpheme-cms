# Review: plans/2026-12-04-token-pattern.md

**Adopted by the Architect (4 Dec 2026):** B1 (6.3 moves the whole icon button: Material's values and every context, in one pull
request; rule 4 says so for every component; the former steps 7 to 9 become one step 7, a component per pull request, everything at
once); M1 (the hover, toolbar and button-group rules join 6.3; every hover, focus and pressed selector excludes disabled); M2 (a kind or
state sets current-value tokens, a context sets M3's tokens only); M3 (`--mo-comp-icon-button-outline-width` from M3's per-size width);
M4 (Tests 2 and 3 name the page, the controls and the values to read; the coloured-section test uses the drag handle on the demo page
*Section colours*; a new Test 4 for the contexts); nits 1 to 10. **To the owner:** B2 as question 1 (#1497 is live in 0.19.8; the merge
of `main` into 0.19.9 should take it, with a one-off allowlist growth). Question 2 (6.3's size) is the Architect's to decide within the
owner's decisions: decided yes.

**Second round (4 Dec 2026):** no blockers; M5 (Material's snackbar hover rule joins 6.3) and M6 (the dead cards-on-a-colour context
is removed after a `git grep`; Test 4 drops `/blocks/cards/`) adopted; nits 1 to 5 and Test 3's wording adopted. No new owner questions.

**Owner (4 Dec 2026, "Yes yes"):** question 1 yes (0.19.9 keeps #1497; its colour mixes are added once to the `mix` entries of `scripts/color-roles.allow.mjs`, removed by 0.19.10 step 6.3); the plan approved.

## Report 1 (16:43 UTC, first review)

From the review session `session_01GGzusMNAoYsUfrn8ZCuBgh`, 4 Dec 2026.


    Review of plans/2026-12-04-token-pattern.md (reviewer session). EGM could not be installed: the session's permission classifier refused the plugin install, so I ran stages 5 to 9 by hand and checked the plan against the files. Full report below.

    # Review: plans/2026-12-04-token-pattern.md (0.19.10)

    Checked against `feature/0.19.10` at 1c60c3e, `origin/feature/0.19.9` at 58068a1 and `origin/main` at d300d2b.

    Verdict: **not ready**. 2 blockers and 4 majors. The pattern works as CSS, and the M3 token names and values are right. The problems: step 6.3 applies the pattern to the icon button while the rest of that button's declarations stay in the old model, and #1497 is already live.

    ## Blockers

    ### B1. Step 6.3 shadows every icon-button token that is set anywhere but the button (Material's values and eight contexts)
    A custom property declared on the element beats an inherited one, whatever the layer. The 0.19.10 plan's own *The token rule*, point 3, says this (`plans/2026-12-03-0-19-10-clean-foundation.md:105-108`). Step 6.3 declares M3's icon-button tokens on `:where(.mo-icon-button)` for "every kind and every state", which includes enabled tokens such as `-filled-container-color` and `-standard-icon-color`. Today those same names are declared on other selectors and reach the button by inheritance:
    - Material: `theme/styles/tokens/material/comp/icon-button.css:3-27` (`:root` and the section swap selectors, **unlayered**, imported by `global.css:16`) and `:28` (`:where(.mo-is-bottom) .mo-sheet__header`).
    - `theme/styles/tokens/ui/comp/icon-button.css`: `.mo-text-field__trailing-action` (:102), the wide bottom sheet header (:110), `.mo-snackbar` (:117), `:where(.mo-toolbar).mo-is-vibrant` (:125) and the cards on a colour (about :195-201), plus its `:root` blocks.
    - `src/editor.css`: `.mo-editor-screen-bar, [data-search-controlled] .mo-search-view__header`.

    After 6.3, the button's own declaration shadows each of these:
    - the vibrant toolbar's icons lose on-primary-container;
    - the snackbar's close button loses its inverse colour;
    - the filled button on cards on a colour loses the accent;
    - every Material value that differs from the base default is lost.

    The plan moves all of this in step 9, so 6.3 would ship visible regressions, and its Test 5 (`compare-styles` green) fails.

    **Fix:** step 6.3 does step 9 for the icon button in the same pull request:
    - Material's `tokens/material/comp/icon-button.css` moves onto `:where(.mo-icon-button)` in `@layer components`. It is imported after base, so it still wins by order.
    - Each context above is rewritten as `<context> .mo-icon-button {…}` (rule 6).
    - 6.3 and *Contexts* list the eight selectors.
    - The plan adds a general rule for steps 7 to 9: a component moves to rule 4 together with its theme declarations and all its contexts, in one pull request.

    ### B2. #1497 was released in 0.19.8, and the *0.19.9* section reverts it
    `origin/main` `CHANGELOG.md:62` reads: "05a2946: A block's disabled Move up and Move down buttons use Material 3's disabled icon colour instead of dimming the whole button." `latest` on npm is 0.19.8, and the release commit e95d396 consumed `.changeset/icon-button-disabled.md`. So:
    - The live look today is #1497's. Keeping 0.19.9's side of `buttons.css` and `src/editor.css` in the merge of `main` reverts a released change, and live sites get the dimmed buttons back in 0.19.9.
    - "Leaves out `.changeset/icon-button-disabled.md`" changes nothing: that file is no longer on `main`.
    - 6.3's changeset and release note repeat a line already published in 0.19.8.

    This conflicts with the owner's decision of 4 Dec ("0.19.9's disabled icon button unchanged until then"). That decision seems to assume #1497 was not live. I flag it and do not overturn it: see question 1.

    **Fix, if the owner agrees:** the merge takes `main`'s side of #1497 and adds an allowlist entry in `scripts/color-roles.allow.mjs` for its `color-mix`. That is a one-off growth of the list, which the owner approves. 6.3's note is reworded rather than repeated.

    ## Majors

    ### M1. Paint rules that are not in 6.3's file list still paint
    Rule 5 ("no kind or state rule paints") only holds if 6.3 also changes these files:
    - `theme/styles/material/icon-buttons.css:20-39` (`@layer components`, imported later): its hover rules paint `background` and `color` directly, so a disabled button still gets the hover layer. Test 1's "no state layer on hover" fails.
    - `theme/styles/ui/toolbar.css:91-145`: the vibrant toolbar paints `.mo-is-standard:not([aria-pressed='true'])` at (0,3,0) and is imported after `buttons.css` (`ui.css:58,88`). Once the `opacity` rule is gone, a disabled icon button there looks enabled.
    - `buttons.css:497-521`, `toolbar.css:83,111,145` and `button-groups.css:117,122`: the pressed rules exclude `:disabled` but not `[aria-disabled='true']`, so Move up (`src/blockRow.ts:117`) still gets the pressed colours.

    **Fix:** add these three files to 6.3. Every hover, focus and pressed selector excludes `:is(:disabled, [aria-disabled='true'])` and sets only current-value tokens.

    ### M2. Rules 5 and 6 contradict each other
    Rule 5 says "a context only sets current-value tokens", but rule 6's example sets M3 tokens. If a context sets current-value tokens, its specificity ties or beats the state rules, so file order decides, and a theme cannot reach the value.

    **Fix:** rule 5 says a kind or a state sets current-value tokens. Rule 6 says a context sets only M3 tokens (the pairs) on the component inside it, never a current-value token.

    ### M3. The example breaks rule 1
    `box-shadow: inset 0 0 0 1px …` puts a literal `1px` in a paint property. M3 prints the outline width per size: `md.comp.icon-button.{xsmall,small,medium,large,xlarge}.outlined.outline.width`.

    **Fix:** add a current-value token `--mo-comp-icon-button-outline-width`. The size rules set it from M3's width for outlined, and to `0` for the other kinds.

    ### M4. Tests 3 and 4 cannot be run as written (skill `qa`: runnable from Where and Do alone)
    - Test 3: no demo page has a block in a coloured section, and "make one in the demo editor" names no control. Give the exact menu and item.
    - Test 4: "the selection's keys" names no key. Give the exact gesture or key combination.
    - Test 1: add "computed `background-color` unchanged on hover", so the result can be read.

    ## Nits
    1. Today's `.mo-icon-button { --mo-comp-icon-button-box … }` (`tokens/ui/comp/icon-button.css:4`) is not wrapped in `:where()`. Say whether 6.3 wraps it.
    2. Counting property-level `color-mix()` on `feature/0.19.10` gives about 52 in 21 files, 8 in `buttons.css`, not "about 101 in 31, 14". Drop the numbers and let `--list` decide.
    3. `check-color-roles.mjs` can do what 6.2 asks: `propertyAt` already returns the property (:168). But `compare()`'s messages (:195-199) and the rule regex at :237 must learn `paint-mix`.
    4. In 6.2's tests, "a mix of two roles in a token fails" should end "whose percentage is not an opacity token". A state layer over a container still passes.
    5. The third token of each pair (`…-disabled-icon`, `…-disabled-container`) and `--mo-comp-editor-block-handle-*` also have no M3 name, so they also go in `m3-tokens.ours.mjs`.
    6. The handle uses `--mo-sys-state-disabled-state-layer-opacity` (0.38) as the content opacity. M3's 0.38 for an icon is the component's `disabled.icon.opacity`. Say which one the handle takes and why.
    7. In `src/editor.css`, only the disabled `opacity` (:923) goes. The handle's show and hide opacity (:913-916, :928-931) stays.
    8. Removing `buttons.css:340` also drops `cursor: default`. Keep it for `:is(:disabled,[aria-disabled='true'])`.
    9. The comment at `base.css:2` says Material's rules sit in the layer `fallback`. In fact its token files are unlayered and `material/icon-buttons.css` is in `components`. Rule 8's "a theme's rules are unlayered" does not describe Material.
    10. `ComponentGallery.tsx:293,297` is right. Check that `SiteIconButton` accepts tonal selected disabled.
    11. The M3 names and values match `docs/m3-tokens/md.comp.icon-button.*.json`. No change needed.
    12. Rule 4 holds for the system remap: `tokens/material/sys.css:81-104` swaps on-surface on the children of the section and on the editor's `[data-section-color]` nodes. It fails only where a context sets component tokens (B1).

    ## Questions for the owner
    1. **0.19.9 and #1497.** #1497 was released in 0.19.8 and is live. If the merge of `main` keeps 0.19.9's side, 0.19.9 brings the dimmed buttons back on live sites. Should the merge take `main`'s side, with one allowlist entry removed in 0.19.10? Recommendation: yes.
    2. **Step 6.3's size.** To fix B1 and M1, step 6.3 moves all of the icon button at once: its tokens, eight contexts, Material's hover rules and the toolbar's paint rules. Is one larger pull request fine, with steps 7 to 9 doing the same for each component? Recommendation: yes.

    The full report is in this reviewer session's scratchpad: /tmp/claude-0/s/211255992792/scratchpad/consolidated_review_report.md

## Report 2 (16:46 UTC, conditions on the revision)

From the review session `session_01GGzusMNAoYsUfrn8ZCuBgh`, 4 Dec 2026.


    Reviewer: the revised plan did not arrive. The message body after "The revised plan:" is the single word "PLACEHOLDER". Please send the full text, or push it to a branch and name the path. I will then review only the changes.

    Meanwhile, I checked the two points you named against `feature/0.19.10` at 1c60c3e.

    **1. Test 3 can be run, with two conditions.**
    - The demo page exists: `demo/src/content/pages/blocks-section-colours.md`, path `/blocks/section-colours/`. It has sections on Surface, Primary, Secondary, Tertiary and an image, each with the main blocks.
    - Every block's handle is disabled while two blocks are selected. `blockSelectable()`'s `sync` (`src/MarkdownEditor.tsx:567`) runs `dimHandle()` on each block whenever the selection changes. `dimHandle()` (`:817-821`) sets `aria-disabled` when `blockSelection.places().length > 1`.
    - Every handle is shown while blocks are selected. `sync` adds `mo-site-block-marks` to every block when anything is selected (`:563`). The show rule `.mo-editor-text :is(.mo-site-block-has-row, .mo-site-block-marks, .mo-site-block-dragging) > .mo-site-block-handle` matches that class (`src/editor.css` about 935).
    - The section remap reaches the handle. The handle is a child of the block's own element (`dom.appendChild`, `:873`). That element is a top-level ProseMirror node, and `src/sectionFrame.ts:61` gives it `data-section-color`. `tokens/material/sys.css:82,88,94` remaps `--mo-sys-color-on-surface` on `.mo-editor-text .ProseMirror > [data-section-color=…]`. So a handle token declared on `.mo-site-block-handle` as `var(--mo-sys-color-on-surface)` becomes on-primary-, on-secondary- or on-tertiary-container.
    - Condition (a): the "Surface" section is `data-section-color='surface'` and is not remapped, so the test's expected value there is plain on-surface. The image section is remapped to inverse-on-surface (`sys.css:103-104`). Name the expected value for both.
    - Condition (b): the test must name the exact gesture that selects two blocks. In the code, a long press calls `select.long` and a tap calls `select.tap` (`:870`). I can't tell from the code which key combination selects a block. Write the one QA uses at 1280 px. If it is a long press, say "long-press a block's handle, then tap a second block".

    **2. Moving Material's declarations into `@layer components` after the base works, with one condition.**
    - Material still wins over the base defaults only if both declare on `:where(.mo-icon-button)`. Then they tie at (0,0,0), and `global.css` imports Material after `base.css`, so Material wins by order.
    - Today the base declares on `.mo-icon-button` at (0,1,0) (`tokens/ui/comp/icon-button.css:4`), and `.mo-icon-button[aria-pressed='true']` at (0,2,0) (`:92`). Any Material token also declared there would lose to the base. Today those two blocks only set working tokens (box, ratio, width, glyph, corners), which Material does not set, so there is no clash yet. The plan should still say: "the base's M3 tokens move onto `:where(.mo-icon-button)` too, never `.mo-icon-button`". That is nit 1, made a requirement.
    - Material loses to the contexts as it should. Every context `<ctx> .mo-icon-button` is at least (0,1,0): for example `:where(.mo-toolbar).mo-is-vibrant .mo-icon-button` and `.mo-snackbar .mo-icon-button` are (0,2,0). Each beats `:where(.mo-icon-button)` in the same layer, whatever the order.
    - `src/editor.css` is unlayered (it has no `@layer`). Its context (`.mo-editor-screen-bar, [data-search-controlled] .mo-search-view__header`, `:1866-1869`) becomes `… .mo-icon-button` unlayered and beats every layered rule, as it does today.
    - Material's and the base's two sheet-header contexts (Material `:where(.mo-is-bottom) .mo-sheet__header`; base `:where(.mo-sheet__container).mo-is-bottom[data-wide='side-sheet'] > .mo-sheet__header`) are already both in `@layer components`. Adding ` .mo-icon-button` to each keeps the base's wide side-sheet header above Material's, as today: 48 px and a 24 px icon at width ≥ 37.5rem.
    - Note that the kind, size and state rules set current-value tokens and the contexts set M3 tokens, so they never compete, whatever their specificity.

    I'll review the changes as soon as the text arrives.

## Report 3 (16:47 UTC, review of the revised plan)

From the review session `session_01GGzusMNAoYsUfrn8ZCuBgh`, 4 Dec 2026.


    Reviewer: review of the revised token-pattern plan (changes only), checked on feature/0.19.10 at 1c60c3e.

    Verdict: B1, M1 to M4 and nits 1 to 10 are resolved. There are no blockers. Two majors remain, and both are small.

    ## Majors

    ### M5. 6.3's Paint list misses Material's snackbar hover rule
    - The plan cites `theme/styles/material/icon-buttons.css:20-39`.
    - The same file paints an icon button again at `:49-58`: `.mo-snackbar :where(.mo-icon-button).mo-is-standard:hover { background: color-mix(…); color: … }`. That rule sets `background` and `color` directly, which breaks rule 5. It also does not exclude disabled. And it keeps a `color-mix()` in a property, so `paint-mix` stays allowlisted for the file.
    - **Fix:** cite the whole file in 6.3 ("every icon-button rule of `material/icon-buttons.css`, the snackbar's hover at about 50 included"). Its snackbar colours become M3 tokens that the context `.mo-snackbar .mo-icon-button` sets (M3 prints `md.comp.icon-button.standard.hovered.state-layer.color` and `.opacity`).

    ### M6. Test 4's cards item has nothing to look at, and the cards context is probably dead
    - No standard Cards view draws an icon button: `theme/blocks/cards`, `theme/blocks/pricecards` and `src/standard/cards` have no `IconButton`, `mo-icon-button` or `iconButtonClass`.
    - On `/blocks/cards/`, the filled cards on Primary, Secondary and Tertiary (`demo/src/content/pages/blocks-cards.md:23` and others) hold only `.mo-button`s.
    - So the context `.mo-block-cards__<color> .mo-block-cards__card` in `tokens/ui/comp/icon-button.css:197-201` (and the accent tokens above it, about :190-192) colours nothing in the CMS.
    - **Fix:** 6.3 checks with `git grep` whether any part puts an icon button in a card on a colour. If none does, the context goes (CLAUDE.md, *No backwards compatibility*: no code kept for nothing). Then Test 4 drops `/blocks/cards/` and *Contexts* does not list it. If one does, Test 4 names that part.

    ## Test 3: it can be run
    I checked this against the code:
    - On a mouse, the mark shows on the block being pointed at (`src/editor.css:943-998`, the `:hover` under `@media (hover: hover)`). Clicking it toggles the selection (`src/MarkdownEditor.tsx:615-618`).
    - Once one block is selected, every block shows its mark and its handle (`mo-site-block-marks`, `:563`; `editor.css:935,989`).
    - With two blocks selected, `dimHandle()` disables every handle (`:567`, `:817-821`).
    - The handle is a child of the top-level node that gets `data-section-color` (`src/sectionFrame.ts:61`). `tokens/material/sys.css:82,88,94` remaps on-surface on that node, so the expected colours are right.

    Two nits on the wording:
    - (a) "one outside the sections": every block on *Section colours* is inside a section, because the page opens with `<div data-section="surface">` before any block. Write "a handle in the section on Surface (on-surface at 38 %)".
    - (b) Add the image section, where the expected colour is inverse-on-surface at 38 % (`sys.css:103-104`). Otherwise the remap's fourth kind goes untested.

    ## The cascade of rule 4: confirmed
    - The base and Material both declare on `:where(.mo-icon-button)` in `@layer components`. They tie at (0,0,0), and `global.css` imports Material after `base.css`, so Material wins by order.
    - Every context `<ctx> .mo-icon-button` is at least (0,1,0), so it beats both.
    - `src/editor.css` is unlayered, so its screen-bar context still beats all of them, as today.
    - The base's wide side-sheet header context still beats Material's bottom-sheet header context. The two are (0,3,0) and (0,1,0) today and stay in that order with ` .mo-icon-button` added.
    - 6.3 now wraps line 4 in `:where()`, which closes the one risk I found: today `.mo-icon-button` at (0,1,0) would beat Material.

    ## Nits
    1. Rule 6 says a context sets M3 tokens only. Today's contexts set non-M3 names: `--mo-comp-icon-button-filled-hover`, `-standard-selected-text`, `-standard-surface`, `-standard-line` (`tokens/ui/comp/icon-button.css:103-104,119-120,126-131,191-201`). 6.3 should say these are replaced by their M3 names: `…-standard-selected-icon-color`, `…-filled-hovered-state-layer-color` and `-opacity`, and so on, or by nothing where M3 prints no value (`surface` and `line` are transparent by default).
    2. *0.19.9*: #1497's icon mix uses `--mo-sys-state-disabled-state-layer-opacity`. The current `mix` rule already lets that pass as a state layer (`check-color-roles.mjs:170`). Only the container mixes that read `--mo-comp-icon-button-disabled-container-opacity` fail. So the one-off allowlist growth is smaller than "its color-mix()". Let `--list` give the exact entries.
    3. *0.19.9*: #1497 also brings a fallback, `var(--mo-sys-state-disabled-state-layer-opacity, 0.38)`, onto `feature/0.19.10` with the next forward merge. Step 5's guard would fail on it if 6.3 had not removed it first. Step 6 runs before 4.6 and 5, so the order holds. Say in 6.3 that it also removes that fallback.
    4. Step 7's order lists "buttons" first, but the icon button is done in 6.3. Write "buttons (the icon button done in 6.3)" so no one moves it twice.
    5. In Test 2, "press it" depends on the ripple. `theme/ui/ripple.script.ts:64` already skips `[aria-disabled="true"]`, so expecting no pressed layer is right. You could cite that line as the source.

    ## Questions for the owner
    None new. Question 1 (0.19.9 and #1497) stands as you wrote it.

## Report 4 (16:47 UTC, confirmation)

From the review session `session_01GGzusMNAoYsUfrn8ZCuBgh`, 4 Dec 2026.


    Reviewer: your two additions are confirmed, and my report on the full revised text (sent a moment ago) still stands.

    1. **Test 3's gesture.** It matches the code. On a mouse, the mark shows on hover (`src/editor.css:995`, under `@media (hover: hover)`). Clicking it calls `toggle()` (`src/MarkdownEditor.tsx:615-618`). After the first block is selected, every block shows its mark (`editor.css:989`). So "the same on a second block" works without pointing at it first. The expected values are right: on-surface at 38 % on Surface (no remap) and inverse-on-surface at 38 % on the image section (`tokens/material/sys.css:103-104`). I have no further remark on Test 3.
    2. **Wrapping lines 4 and 92 in `:where()`.** This is safe:
       - `:where(.mo-icon-button)[aria-pressed='true']` (0,1,0) still beats the round default `:where(.mo-icon-button)` (0,0,0).
       - It still loses to `:where(.mo-icon-button).mo-is-square[aria-pressed='true']` (0,2,0, `tokens/ui/comp/icon-button.css:97`).
       - The size rules set `-square` and `-pressed`, not `-corners`, so they don't collide.
       - With the base on `:where()`, Material wins over the base by import order and loses to every context.

    What remains open from my report: M5 (Material's snackbar hover rule at `material/icon-buttons.css:49-58` is missing from 6.3's Paint list), M6 (Test 4's cards item: no standard Cards view draws an icon button, so the cards-on-a-colour context is probably dead and should go), and nits 1 to 5. Question 1 for the owner stands. I'm stopping here.

