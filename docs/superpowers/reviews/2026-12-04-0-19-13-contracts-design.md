# Review: specs/2026-12-04-0-19-13-contracts-design.md

**Adopted by the Architect (4 Dec 2026): all findings.** First review: M1 to M9 and nits 1 to 17 adopted (nit 17 is outside the spec and belongs to 0.19.10's fallback clean-up); its three questions went to the owner, who answered them (spec, *The owner's answers to the review's questions*). Re-review: R1 and nits 1 to 5 adopted. Review of section 1 after the owner's answers: S1, S2 and nits 1 to 5 adopted. EGM could not be installed in the review session (its permission check refused the plugin), so the reviews were done by hand with EGM's stages 5 to 9. Approved by the owner, 4 Dec 2026 ("Approve").

Review session: `session_01GGzusPDJ4ZQEmA1fB9Xrnt`, branch read `feature/0.19.9` at cf372a8.

## 1. First review (06:52 UTC)

Branch read: `feature/0.19.9` at cf372a8. **EGM was not used:** the sandbox's permission classifier refused `claude plugin marketplace add google/elephant-goldfish-model`, so I reviewed by hand with EGM's stages 5 to 9. I read the M3 pages with Playwright: every page cited, plus the app-bars guidelines and overview, the cards overview, specs and accessibility pages, and icons *Applying icons*. I read the cards' media corners from the guideline images. Nothing committed, pushed or commented.

### Blockers
None. The direction holds and matches every quoted owner decision. The majors are gaps a developer would hit in steps 1, 3, 4 and 5.

### Majors

**M1. The header holds more than M3's app bar slots (section 1, Test 8).** `theme/components/Header.astro:64-105` draws the main menu inline on a computer, with sub-menus. `:113` draws `<MobileNav />` (mobile-menu.json). `site/site.ts:79-80` turns the menu off with `menu.json` `enabled`. M3's *App bars › Specs* anatomy lists only "Container, Leading button, Trailing elements, Headline, Subtitle". The spec's "slots only … nothing else" and Test 8's "no visible change" can't both hold.
Fix: say where the inline menu and the navigation bar go: as header fields named in M3's words, or drawn by the layout outside the part. Drop `menu.json` `enabled`, since a missing `leading` already means off.

**M2. Today's footer isn't blocks, and no standard blocks exist for its parts (section 1, Test 3).** `Footer.astro:17-23` builds the contact list from Business data, and `:29-30` draws the logo mark and site name. It also holds the cookie settings and the Light/Auto/Dark button group (`:2-6`). Through `:58` and `Base.astro:203-208`, a blog post's related posts fill the slot `footer-column`. `footer.json` holds only text, headings and links. "footer.json becomes the default footer" and Test 3's "same content" need new blocks, and a new block is a new component, which is the owner's decision.
Fix: either the footer is blocks plus fixed rows drawn by the theme and turned on in its front matter, or it gets new standard blocks (Q1). Also say where related posts go.

**M3. Today's editor screens write the files this version removes (step 1, *Not here*).** Globals › Header and Globals › Footer write `header.json` and `footer.json`:
- `src/HeaderSettings.tsx`, `src/useDataFiles.ts:1`, `src/headerPreview.mjs:1-6`;
- `src/FooterSettings.tsx`, `src/footerPreview.mjs:1-9`;
- `defaults/collections.ts:747-749,856-859`.

Their previews swap the parts marked `header-nav`, `header-menu`, `mobile-nav`, `header-cta`, `footer-text` and `footer-links`.
Fix: step 1 either points both screens at the default part's file or removes them until 0.23 (Q2). List which `data-editor` names become contract.

**M4. A theme can't replace the header or footer, and the layouts don't draw them (section 1).** `THEME_FILES` (`site/theme.mjs:56-67`) has no `Header.astro`, `Footer.astro` or `Base.astro`. `Base.astro:3-4,189,203-208` draws the header and footer; `PageLayout` and `PostLayout` don't. `PageLayout.astro:13,96` only wraps Base. So "the marks are contract with every theme" binds no theme.
Fix: pick one (Q3):
- (a) Header and Footer join `THEME_FILES` as "may have"; their props and required marks become THEME_API.
- (b) They stay the CMS's, and their marks stay internal.

Either way, name Base as the place the part is passed in, and say what a theme's own PageLayout must pass on.

**M5. The new pack layout breaks the icon pack contract, which has its own version (sections 3 and 7).** `lib/contracts.mjs:34-41` sets `ICON_PACK_API = 1`. `docs/icon-pack-contract.md` defines flat `<icon>.svg` and `-fill.svg` files, a `pack.json` `style` (outline/filled/duotone/mixed) and installs at `src/icon-packs/<id>/`. Step 7 raises only THEME_API and APP_API.
Fix: in step 7, raise ICON_PACK_API to 2 and rewrite the doc. Replace `style` with the folders (M3: "three styles: outlined, rounded, and sharp"). Give store packs the same layout, and decide whether `-fill` stays a file suffix or becomes a `filled/` folder.

**M6. The owner's Style choices already live in three files (sections 4 and 6).** `src/data/colors.json`; `src/data/motion.json` `{scheme}` (`site/motion.ts:1-4`, `lib/motion.ts:3-5`); `src/data/icons.json` `{pack}` (`site/theme.mjs:36-37,149-151`). Motion and icons aren't "a token and its value".
Fix: either `style.json` replaces all three, with each section in its own shape (color roles, motion scheme, icons pack, token→value for the rest, and `themes.<id>` for theme settings) and the three files moved in the same step, or there is one file per section. As written, the spec has both.

**M7. "The owner's choices win" only holds where a part reads the system token (section 4, Test 6).** `tokens/material/comp/card.css:9-10` points cards at `--mo-sys-shape-corner-medium`, but `:51-53` points `.mo-block-cta` at `extra-large`. A theme that rebinds a component token escapes the owner's choice. The M3 quote also drops "Whenever possible," before "component tokens should point to a system or reference token".
Fix: the token rule says a theme sets ref and sys tokens to values and component tokens only to sys tokens, enforced in `check:themes`; the owner's choices override the sys tokens. Test 6 should expect square corners on the cards that read `medium`, not "whatever the theme sets".

**M8. The spec doesn't say how the CMS switches a theme's own effects off (section 5, Test 7).** The only hook today is `[data-reveal]`, gated by `prefers-reduced-motion: no-preference` and `:not([data-motion-scheme='calm'])` (`theme/styles/base.css:263-265`). A blanket `animation: none` would also stop the continuous indicators that skill `theme` exempts.
Fix: name a hook in the contract: a `data-motion-effect` attribute, or reuse `data-reveal`. The CMS emits the off rule for calm and for reduced motion. `check:themes` fails `@keyframes`, `animation` and `animation-timeline` used outside the hook. Test 7 needs a demo page with a theme slide-in, and Material has none today.

**M9. A theme setting has no value for CSS to read (section 6).** The spec gives `kind`, `options`, `default` and `token`, but no value per option. CSS can't branch on "On"/"Off" without style queries, and section 4 forbids fixed values.
Fix: each option carries the token's `value`, and a switch gets an `on` and an `off` value. Values are token references or 0. The `--mo-theme-*` tokens are declared in the theme's token file and read with no fallback. Example: `card-media-bottom-corners`, switch, on `var(--mo-comp-elevated-card-container-shape)`, off `0`.
M3 check on the card media: the *Cards › Guidelines* images show both forms:
- a full-bleed image with square bottom corners (the World Tour card);
- inset images rounded on all four corners (the card grid).

Material rounds the bottom corners today (`theme/styles/cards.css:306-316`). So the setting picks between two forms M3 shows.

### Nits
1. Add M3 *Applying icons* to Sources: "four axes: weight, fill, grade, and optical size"; weight 100–700; fill "0 to 1" (so a boolean `fill` is a simplification, and should say so); optical size 20–48dp. The page prints grade values -25 and 0; give a source for 200.
2. The app bar quote isn't on the page. Use the exact text: "Images can be added to app bars and can replace label text on small app bars" (specs) or "Image logos can replace all text in small app bars" (guidelines).
3. Restore "Whenever possible," in the design-tokens quote.
4. `sticky` is a new field: the header is always sticky today (`theme/styles/site-header.css:8`). That contradicts "nothing else", and *Not here* defers the switch to 0.23. Say the field is in the contract now, default On, with its screen in 0.23.
5. Say the header's `title` is the part's name in the editor, not M3's headline.
6. `leading` names "another menu file", but there is only `menu.json`. Say where other menus live, or drop "another".
7. `trailing` lists search, which the header doesn't have. M3's trailing elements are icon buttons, while today's call to action is a filled button plus a text button (`HeaderCta.tsx`). Name the M3 component for each.
8. Naming: `parts.json` names headers too, but `parts/` holds only footers, and `area: footer` repeats what the folder says.
9. `provides` is one string. Decide before APP_API freezes whether an app can provide two functions.
10. Step 2 should remove `LegacyCategory` and its map (`lib/storeCategories.mjs:12,54-55`), `ONE_APP_TYPES` (`lib/appTypes.mjs:10-15`) and `docs/app-contract.md:7-9`.
11. The THEME_API raise is the moment to drop the `SiteTopAppBar` and `SiteExposedDropdownMenu` aliases (`src/themeUi.ts:42,53`), unless 0.19.10 does.
12. The spacing tokens are `--mo-ref-space-*` (reference level). Name which tokens the owner and a theme set.
13. `--mo-ref-typeface-brand` doesn't exist yet (only `plain`: `tokens/base/ref.css:37`, `material/ref.css:70`), and the type scale reads only `plain` (`tokens/ui/ref.css:136-156`). Make 0.19.9 step 2.13 a precondition of step 4.
14. Say where in theme.json a theme marks its defaults as designed for it.
15. Record parallax and slide-ins as self-made under the owner's decision, if skill `material-3` requires it.
16. Step 1 is large; consider splitting it into header, footer and the per-page choice.
17. Pre-existing, outside this spec: `var(--mo-comp-…, var(--mo-comp-block-radius))` fallbacks in `theme/styles/cards.css:158-160,195,313-316` break the no-fallback rule.

### Tests
- Test 3 fails as written (M2). Test 7 needs an effect that exists (M8).
- Test 4: the demo installs no redirects app (`demo/src/data/apps.json:1`). Say which two apps and how they're installed.
- Missing tests:
  - a theme setting changes its token;
  - *Reset to theme*;
  - a pack in the new layout draws its icons;
  - a category's own header;
  - an app without `provides` has no rivals;
  - `menuSide: end` still works.

### Questions for the owner
1. **Footer parts.** The contact list from Business, the cookie settings and Light/Auto/Dark are not blocks. Should they become new standard blocks, or stay fixed rows the footer turns on?
2. **Header and footer screens.** Globals › Header and Globals › Footer edit `header.json` and `footer.json` today. In 0.19.13, should they point at the default header and footer, or be removed until 0.23?
3. **A theme's header.** Should a theme be able to bring its own `Header.astro` and `Footer.astro`, or only style the CMS's?

## 2. Re-review of the changes (06:54 UTC)

Re-review of the changes (feature/0.19.9 at cf372a8). Nothing committed, pushed or commented. Everything you adopted fixes its finding. One major and five nits remain.

**Major**
**R1. The mobile navigation bar has no field.** Section 1 moves `mobile-menu.json` into `src/data/menus/`, but a header has only one `navigation`. Today the header also draws the bar of the mobile menu under itself: `<MobileNav />` at `theme/components/Header.astro:113`, the `mobile-nav` mark in `src/headerPreview.mjs:1-4`, and its own on/off in `site/site.ts:81`. "How the navigation is drawn is the CMS's drawing" covers inline vs drawer, but not this second menu.
Fix: add a header field `navigationBar` (M3's *Navigation bar*), naming a menu file; no field means no bar. Or say the bar leaves the header and the layout draws it. Add it to Test 8 at 390 px.

**Nits**
1. **Grade 200 has no source on M3.** *Applying icons* prints only "At grade 0", "negative grade", "-25" and "the default grade … is 0, and -25 for a light icon on a dark background". Nowhere does it print 200. Either cite Material Symbols on fonts.google.com for the range -25 to 200, or take 200 out.
2. **The keyframes check needs a scope.** Material's shared styles have 30 `@keyframes`/`animation` lines in `theme/styles/*.css` and `theme/styles/ui/*.css` (ripple, indicators, menus). Skill `theme` lets a theme restyle a continuous indicator ("except for a continuous indicator"). So `check:themes` should check only a theme's own files, and should exempt rules on the indicator classes. Otherwise it fails a theme for restyling the loading indicator.
3. **`data-reveal` is used in five more files** besides Base.astro: `theme/components/Section.astro`, `EndBlock.astro`, `PageSection.astro`, `theme/scripts/motion.ts` and `scripts/compare-styles.mjs`. Step 7 renames it in all of them.
4. **The footer's `cookies: On` stays conditional.** Today the cookie settings show only when the cookie banner is on and has something to ask (`Footer.astro:17-18`). Say that On still means "when there is a banner".
5. **"Written … as system-token values" doesn't fit two sections.** `motion` (a scheme) and `icons` (a pack id) are not token values. Say that `shape`, `elevation`, `spacing`, `typography` and `color` are written as token values, and `motion` and `icons` are read as today.

Test 4 is fine as written. The demo already carries test apps (`demo/src/apps/`: `kind-dialog`, `kind-sheet`), so two more for `provides` fit that pattern.

## 3. Review of section 1 after the owner's answers (07:12 UTC)

Changes-only review of section 1 after the owner's answers (feature/0.19.9 at cf372a8; nothing committed, pushed or commented). It fits all three owner answers. Most of today's settings and marks have a place. Two majors and five nits remain.

**Majors**

**S1. The navigation bar's menu has no setting.** Today the bar under the header has its own On/Off (`mobile-menu.json` `"enabled"`, `demo/src/data/mobile-menu.json:2`, read at `site/site.ts:81-82`), and Globals › Header edits it (the `mobile-nav` mark, `src/headerPreview.mjs:1-4`). The new section 1 makes the bar a fixed place "from its own menu file", but names no file and no setting. It removes `menu.json`'s `enabled` but leaves `mobile-menu.json`'s. So Globals › Header has nowhere to save *Mobile menu* On/Off.
Fix: add a header front-matter setting `navigationBar: <menu name>`; absent means no bar. Remove `enabled` from both menu files. Say that the menu button (leading) is drawn only when the header has a `navigation` block. Today that is `navShown` (`site/site.ts:79-80`).

**S2. "Save them into the default part's blocks" needs a rule for finding the blocks.** Globals › Footer writes four values: `text`, `contactHeading`, `linksHeading` and `links` (`src/footerPreview.mjs:6-8`). Globals › Header writes the button, the phone toggle and `menuSide` (`site/header.mjs:8,15-24`). Once these are blocks in a Markdown body, the screen must find "the" paragraph, heading or links block to rewrite. A hand edit of the file ("other blocks … are written in the files until 0.23") can add, reorder or remove blocks.
Fix: say how the screen finds what it rewrites:
- Each block the screen owns carries a fixed id in its props (`id: "footer-text"`, `"footer-contact-heading"`, `"footer-links-heading"`, `"footer-links"`, `"header-cta"`), the same names as today's `data-editor` marks.
- The screen rewrites the block with that id. If the id is missing, it adds the block at a fixed place.
- It never touches other blocks.

Also say where the footer's links live. `navigation` reads a menu file, so `footer.json` `links` either move to `src/data/menus/footer.json` (`navigation` names it), or become a text list of links. The test should cover one save each way: Globals › Footer → file, and file → site.

**Nits**
1. **`buttons` is already a standard block** for pages (`src/standard/buttons/`). "Allowed only in parts, not on pages" can't apply to it. Say that `buttons` is the standard block reused in the header, and that the rule covers only the part-only blocks.
2. **The phone isn't a plain button today.** The header's phone leads to the contact page on a computer and calls on a phone (`theme/components/Header.astro:29-33`). The `buttons` block's `to: 'phone'` (`src/standard/buttons/load.ts:2,27`) always calls. Either say the computer behaviour goes, or give the phone target that behaviour in the header.
3. **The part-only blocks' contracts need a home and a look.** Say where they live (`src/standard/<type>/`, or a new `src/parts/<type>/`). They are `site-title`, `site-logo`, `navigation`, `search`, `social-links`, `contact`, `cookie-settings` and `color-scheme`. Skill `theme` *It must have* says "the look of every standard block". Say whether a theme must style the part blocks too, and add them to `check:themes` coverage. They also get a demo page each if they count as standard blocks (`scripts/demo-blocks.mjs`, *The standard blocks*), or say they don't.
4. **Name the check and its words.** "A check fails on any other block": name it (`check:content`), and say which block types count as the footer's "text" (the Markdown body itself, with no `data-block`).
5. **`search` is allowed but unused.** No header has search today, so it adds a block nobody draws yet. Fine if it's meant as a predetermined slot; otherwise drop it until it's built.

Everything else has a place:
- the logo/title (`site-title`/`site-logo`);
- the menu with its desktop sub-menus (`navigation`);
- `menuSide` and `sticky` (front matter);
- the call to action (`buttons`);
- the contact list, cookie settings and Light/Auto/Dark (part blocks; the cookie condition kept);
- related posts (PostLayout);
- the marks (the CMS's own).
