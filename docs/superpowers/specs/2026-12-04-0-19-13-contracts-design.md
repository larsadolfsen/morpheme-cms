# 0.19.13 Contracts (design)

**Status:** approved by the owner, 4 Dec 2026 ("Approve"), after its review (first review 4 Dec 2026: no blockers, nine majors and 17 nits; re-review: one major and five nits; review of section 1 after the owner's answers: two majors and five nits; all adopted, the owner's three answers are in *The owner's answers to the review's questions*; the report is `docs/superpowers/reviews/2026-12-04-0-19-13-contracts-design.md`). Written by Architect (7), 4 Dec 2026. No code here. Path when merged:
`docs/superpowers/specs/2026-12-04-0-19-13-contracts-design.md`.

**Goal:** everything Venus, the store apps and Sara's app build on is settled once, so they are updated one time (0.19.16) and the
versions after them only add. Adding a token, a key or a setting never breaks a theme or an app; renaming or removing one does, and
that is what this version does now, before them.

**Where:** a version of its own, after 0.19.12 (the shared item) and before 0.19.14 Final review, 0.19.15 Review fixes and 0.19.16 Venus
and the apps (owner, 4 Dec 2026: "Yes" to that order; "keep 0.19.15 even if empty"). It is a building version; 0.19.14 and 0.19.15 are
testing versions and hold only what they find themselves (owner, 4 Dec 2026: "nothing may go into a testing version that it did not
find itself"). One step, one pull request (skill `pm`). Nothing is migrated (`CLAUDE.md`, *No backwards compatibility, no fallback*):
the demo and the starter change in the same pull request as the code; Venus and the apps in 0.19.16. `THEME_API` and `APP_API` are
raised once, in the last step.

**Not in it** (decided elsewhere the same day): the site's stylesheet without unused styling stays build work in 0.20.0 with no
contract change; the emphasized type styles and the brand typeface token are 0.19.9's steps 2.11 and 2.13.

## Sources (read 4 Dec 2026)

- M3, *Design tokens* (`m3.material.io/foundations/design-tokens/overview`): "Design tokens are the building blocks of all UI
  elements. The same tokens are used in designs, tools, and code." "Use design tokens instead of hardcoded values." Three classes,
  reference, system and component; of system tokens: "This is where theming occurs." "Whenever possible, component tokens should point to a
  system or reference token, and not contain hardcoded values such as hex codes." Contexts: "device form factors, dark theme, dense layouts, and
  right-to-left writing systems."
- M3, *Type scale tokens* (`/styles/typography/type-scale-tokens`): "15 baseline and 15 emphasized"; the typeface roles
  `md.ref.typeface.brand` and `md.ref.typeface.plain` (`docs/m3-tokens/md.ref.typeface.json`, `md.sys.typescale.json`).
- M3, *Corner radius scale* (`/styles/shape/corner-radius-scale`): ten steps, none to full; "Customizing the corner size of the medium
  style applies the change to all components using this style."
- M3, *App bars › Specs* (`/components/app-bars/specs`): anatomy "Container, Leading button, Trailing elements, Headline, Subtitle";
  "Images can be added to app bars and can replace label text on small app bars."
- M3, the components list (`/components`): no footer component.
- M3, *Cards › Guidelines*: "Cards can contain a headline, subhead, supporting text, media, and actions"; its images show both a
  full-bleed image with square bottom corners and inset images rounded on all four corners (read by the review, 4 Dec 2026).
- M3, *Icons › Applying icons*: "four axes: weight, fill, grade, and optical size"; weight 100–700; fill "0 to 1"; grade -25 and 0;
  optical size 20–48 dp; "three styles: outlined, rounded, and sharp".
- M3, *Motion › How it works* and *Transition patterns*: parallax appears only as iOS's own platform effect and as what the lateral
  pattern does not use ("it does not use a fade or parallax effect").
- WordPress, `theme.json` schema (`WordPress/gutenberg`, `schemas/json/theme.json`): `templateParts` items have `name` ("Filename,
  without extension, of the template in the parts folder"), `title` and `area` ("Block variations for `header` and `footer` values
  exist", default `uncategorized`).

## The owner's decisions (4 Dec 2026)

1. Headers and footers: "Could headers and footers simply be md files?", "Would Json be better for header", "A site should be able to
   have different headers and footerd", "Footer is markdown with blocks.", "I would like both the header and footer to be editable in
   the editor later", "The user may change header and footer on ALL pages."
2. Replaceable functions: an app says what it provides; store categories are only shelves ("Yes").
3. Icons: `Icon` takes M3's axis names and a pack keeps a folder per style ("Yes").
4. Fonts: "Should fonts be handled like icons?", then "Yes".
5. Style: "All these should be customizable for the user" (Color, Elevation, Icons, Motion, Shape, Spacing, Typography).
6. Animations: "Themes may however add animations, transitions etc." and "What about paralex scrolling or items sliding in from the
   side"; locks: "Should a theme be able to lock settings", answered no ("Yes" to no locks).
7. Theme settings: "A theme may bring ours own setting, eg. Should the bottom radius on a card media be rounded out not", then "Yes".

## 1. Headers and footers as parts

Owner, 4 Dec 2026: "Both header and footer must be prepared for shifting to blocks. Only predetermined blocks may be used. We don't
have to have the block editor ready for them", then "They are prepared to used blocks and may be build by blocks, but has not editor.
We keep the settings we have now."

- **Both are Markdown with blocks.** Headers in `src/content/headers/<name>.md`, footers in `src/content/footers/<name>.md`; front
  matter `name` and the part's settings (a header's `sticky`, On by default as today, `menuSide`, start or end, and `navigationBar`,
  the menu file of M3's navigation bar under the app bar on small windows, today's mobile menu; absent means no bar); the body is
  blocks, like a page. A footer's text is its Markdown body itself (no `data-block`). M3 prints no footer component; a header is M3's top app bar.
- **Only the part's own blocks.** Each part has a fixed list of allowed blocks; `check:content` fails on any other. They are named as
  WordPress names its blocks wherever WordPress has one (`CLAUDE.md`, names in the data). The part-only blocks (all below but
  `buttons`, the standard block reused in the header) are allowed only in parts, not on pages; their contracts live in
  `src/parts/<type>/`, their look in `theme/parts/<type>/`; a theme styles them as it styles the standard blocks (skill `theme`, *It
  must have*; `check:themes`), and the demo shows them all on one page, `/blocks/parts/`.
  - **Header**, drawn in M3's app bar order: `site-title` or `site-logo` (the headline; "Images can be added to app bars and can replace
    label text on small app bars"), `navigation` (the menu, from `src/data/menus/<name>.json`; `menu.json` and `mobile-menu.json` move
    there and both lose `enabled`: no `navigation` block means no menu, no `navigationBar` means no bar), `buttons` (today's call to
    action and phone, as M3's filled and text buttons; the header's phone keeps today's behaviour, the contact page on a computer and
    a call on a phone), `social-links`. The menu button (leading) is drawn only when the header has a `navigation` block (today's
    `navShown`), and the navigation bar is drawn from `navigationBar`; both are fixed places the CMS draws, not blocks. Search comes
    with the search app bar of 0.23, as a block added then.
  - **Footer:** text (headings, paragraphs, lists, links), `site-logo`, `site-title`, `navigation` (today's footer links move to
    `src/data/menus/footer.json`, which it names), `social-links`, and three of ours,
    as WordPress has none: `contact` (from *Business*), `cookie-settings` (shown only when the cookie banner is on and has something to
    ask, as today) and `color-scheme` (Light/Auto/Dark).
- **The editor keeps today's settings.** No block editor for parts now. *Globals › Header* and *Globals › Footer* keep the settings and
  controls they have today and save them into the default header's and footer's file. Each block a screen owns carries a fixed `id`
  in its props, the same names as today's marks (`header-cta`, `footer-text`, `footer-contact-heading`, `footer-links-heading`,
  `footer-links`); the screen rewrites the block with its id, adds it at a fixed place when it is missing, and never touches other
  blocks; settings in front matter (`sticky`, `menuSide`, `navigationBar`) are written there. Their previews swap the same marked parts
  as today. Other parts, and other blocks in a part, are written in the files until 0.23.
- **Related posts** leave the footer: `PostLayout` draws them after the post, before the footer.
- **Defaults:** `src/data/parts.json` names the default header and footer for pages and for posts.
- **Every page chooses:** `header` and `footer` (a name or `none`; absent means the default) in a page's or post's front matter, in
  `standard-pages.json` for the standard pages, in each category's file, and in an app's settings for the pages an app makes.
- **Where they are drawn:** `Base.astro` receives the page's header and footer, already read, or none, and passes them to
  `Header.astro` and `Footer.astro`; a layout (Material's or a theme's own `PageLayout`/`PostLayout`) passes the page's choice on to
  Base and never picks one. `Header.astro` and `Footer.astro` stay the CMS's: a theme styles them and the part blocks through tokens and
  its own rules on their `mo-` classes, and cannot replace them (owner, 4 Dec 2026). Their editing marks (`data-editor`) are the CMS's own.
- **Not here:** editing parts as blocks, the lists of headers and footers, the choice on a page's settings, the sticky switch: 0.23,
  with no contract change.

## 2. An app says what it provides

- `app.json` gets `provides`: a list of function names from the core's list (today `redirects` and `links`, both replace-one); one app may provide more than one. Absent: the
  app provides none.
- The core's list (`lib/appTypes.mjs`) names each function and whether one item replaces it or several add to it. The rivals of an app
  are found from `provides`, never from its store category or subcategory.
- Store categories decide only where the store shelves an app. `LegacyCategory` and its map (`lib/storeCategories.mjs`),
  `ONE_APP_TYPES` (`lib/appTypes.mjs`) and the category rule in `docs/app-contract.md` go. 0.29.0 builds the rest on `provides`, by
  additions.

## 3. Icons

- `Icon`'s props are M3's axes: `fill` (On/Off; M3's axis runs 0 to 1, of which we draw the two ends), `weight` (100 to 700), `grade` (-25 and 0, as M3 prints them), `opticalSize` (20 to 48). The
  Phosphor words (`IconWeight`: thin, light, regular, bold, fill, duotone) go. Today only `fill` and the default are drawn; the others
  are accepted and drawn as the default until 0.32.0.
- An icon pack keeps its files in a folder per style: `<pack>/outlined/<name>.svg` and `<name>-fill.svg`; `rounded/` and `sharp/`
  may be added later. `pack.json`'s `style` (outline, filled, duotone, mixed) goes: the folders say it. The same layout for a theme's
  packs, a site's (`src/icon-packs/<id>/`) and the store's, and for a theme's own icons. `ICON_PACK_API` goes to 2 and
  `docs/icon-pack-contract.md` is rewritten (step 9).
- How icons are drawn (the variable font or SVG per style) stays 0.32.0's design, inside the CMS.

## 4. The seven Style sections, and fonts

- A theme gives its look in the seven sections only through tokens: colour (already), elevation (`--mo-sys-elevation-*`), icons (its
  pack, `"icons"` in `theme.json`), motion (already), shape (`--mo-sys-shape-corner-*`), spacing (the spacing tokens), typography (the
  type scale and the two typeface tokens, `--mo-ref-typeface-brand` and `--mo-ref-typeface-plain`). No fixed value for these in its
  own CSS; skill `theme` *It must not* gets shape, elevation, spacing and type beside colour, motion and breakpoints. A theme sets
  reference and system tokens to values, and component tokens only to system tokens (never to a value), so the owner's choice on a
  system token reaches every component; `check:themes` fails otherwise. Spacing is the `--mo-ref-space-*` scale.
- Fonts are handled like icons: the theme brings its default fonts in `fonts/` with their licence and sets them only through the two
  typeface tokens; a font the site owner picks (1.6, 3.1) sets the same two tokens and wins.
- **The site owner's choices win.** They are saved in one file, `src/data/style.json`, each section in its own shape: `color` (today's
  `colors.json`), `motion` (today's `motion.json`, the scheme), `icons` (today's `icons.json`, the pack), `typography` (the two
  typefaces), and token and value for `elevation`, `shape` and `spacing`; the three old files move into it in the same step. Its `color`,
  `typography`, `elevation`, `shape` and `spacing` are written after the theme's, on every theme, as token values; `motion` and `icons`
  are read as today. The screens to choose them stay in 1.6 (fonts) and 3.1 (the rest);
  Color and Motion keep theirs.
- **No locks.** A theme cannot stop a choice. It gives its defaults, may name the sections it was designed with in `theme.json`
  (`designedFor`, shown beside the choice), and each section has *Reset to theme*, which removes that section from `style.json`.
- Step 6 needs 0.19.9's step 2.13 (the brand typeface token) first.

## 5. A theme's own animations

- A theme may add animations and transitions of its own (what moves, how, its keyframes; slide-ins as items enter; parallax), and pick
  among M3's transition patterns where the site offers a choice.
- A time-based animation takes its duration and easing from the motion tokens (`--mo-sys-motion-spring-*`, today's rule), so the site
  owner's Motion choice governs it. A scroll-driven one (parallax) moves with the scroll, as the browser's own scroll-driven animations.
- **The hook:** a theme's own moving effect is on an element marked `data-motion-effect` (today's `data-reveal` is renamed to it). The
  CMS writes the rule that switches marked effects off when the site owner picks *calm* and when the visitor asks for reduced motion
  (`prefers-reduced-motion`); a theme does not have to. Continuous indicators are not marked and keep moving, as skill `theme` allows.
  `check:themes` checks a theme's own files only and fails its `@keyframes`, `animation` or `animation-timeline` outside a marked
  element's rules, except rules on the continuous indicators' classes. Step 7 renames `data-reveal` everywhere (`Base.astro`,
  `Section.astro`, `EndBlock.astro`, `PageSection.astro`, `theme/scripts/motion.ts`, `scripts/compare-styles.mjs`).
- Parallax and slide-ins are not printed by M3; they are allowed under the owner's decision of 4 Dec 2026 and recorded as such in
  `docs/material-deviations.md` (self-made).

## 6. A theme's own settings

- `theme.json` gets `settings`: a list of `{ id, label: { "en-US", "da-DK" }, token, kind: "switch" | "choice", on, off (a switch's two
  values) | options: [{ label, value }] (a choice), default }`. A value is a token reference or 0. Each setting sets one of the theme's
  own `--mo-theme-*` tokens, declared in the theme's token file and read with no fallback. No setting runs code. Example:
  `card-media-bottom-corners`, switch, on `var(--mo-comp-elevated-card-container-shape)`, off `0` (M3's card images show both forms).
- The site owner's values are saved in `src/data/style.json` under `themes.<id>`, so switching themes
  keeps each theme's choices. The screen that shows them comes with the customizer (3.1) unless the owner moves it; the contract is
  this list now.

## 7. Steps

1. Headers: the files, the header blocks and their check, the menus' folder, Base and `Header.astro`, *Globals › Header* saving into
   the default header; the demo and the starter moved.
2. Footers: the files, the footer blocks and their check, related posts in `PostLayout`, *Globals › Footer* saving into the default
   footer; the demo and the starter moved.
3. Each page's choice and the defaults (pages, posts, standard pages, categories, app pages).
4. `provides` and the core's list; the rivals found from it; the legacy categories removed.
5. `Icon`'s props and the pack layout; the demo's, Material's and the site packs' icons moved.
6. Style: the token-only rule for shape, elevation, spacing and type in skill `theme` and `check:themes`; `src/data/style.json` read
   and written after the theme's values; *Reset to theme* in the data's shape (the screens later); `colors.json`, `motion.json` and `icons.json` moved into `style.json`.
7. Animations: `data-motion-effect`, the off rule, the check; a demo page with a slide-in.
8. Theme settings: `settings` in `theme.json`, its check in `check:themes`, the values in `style.json`.
9. `THEME_API`, `APP_API` and `ICON_PACK_API` raised once (the `SiteTopAppBar` and `SiteExposedDropdownMenu` aliases go here unless
   0.19.10 removed them); `docs/app-contract.md`, `docs/icon-pack-contract.md` and skill `theme` describe all of the above.

## The owner's answers to the review's questions

1. **Footer rows.** Answered (owner, 4 Dec 2026): both parts are blocks from a fixed list; the four rows are footer blocks.
2. **Globals until 0.23.** Answered: they keep today's settings and save them into the default parts.
3. **A theme's header.** Answered (owner, 4 Dec 2026, "Agree"): `Header.astro` and `Footer.astro` stay the CMS's; a theme styles them and
   their blocks.

## Tests

QA runs these on each step's Preview against the demo (the production branch of the line). Every step also runs Test 8.

1. **A page's own header.** Where: the Preview's site, a demo page whose front matter names a second header. Do: open it and another
   page. Expect: the first shows the second header, the other the default. Source: section 1.
2. **No header or footer.** Where: a demo page with `header: none` and `footer: none`. Do: open it. Expect: no app bar and no footer;
   the page's content starts at the top. Source: section 1.
3. **The footer is blocks and rows.** Where: the Preview's site footer. Do: compare with the demo before the step. Expect: the same
   text, headings, links, logo and name, contact, cookie settings and Light/Auto/Dark, drawn from the blocks of
   `src/content/footers/<name>.md`; an edit in *Globals › Footer* lands in the block with its id and shows after a save, and a hand edit of
   another block in the file shows on the site and is left alone by the next Globals save; related posts after a post, above the footer. Source: section 1.
4. **One redirects app.** Where: the Preview's editor, Apps, with two test apps added to the demo's `apps.json` for this test, both
   with `"provides": ["redirects"]`, and a third without `provides`. Do: turn the second on, then the third. Expect: the first turns
   off; the third turns on without turning anything off. Source: section 2.
5. **Filled icons.** Where: the editor's main menu and a demo page with a filled icon. Do: compare with the demo. Expect: the same
   icons, filled where they were. Source: section 3.
6. **The owner's choice wins.** Where: the Preview with `src/data/style.json` setting `--mo-sys-shape-corner-medium` to 0. Do: open
   `/blocks/cards/`. Expect: the cards that read the medium corner have square corners. Source: section 4.
7. **Calm stops motion.** Where: the Preview's demo page with a slide-in marked `data-motion-effect` (added in step 7), with Motion set to
   *calm*, and again with the device's reduce motion on. Do: scroll it. Expect: items appear without sliding; a loading indicator still
   turns. Source: section 5.
8. **Nothing else changes.** Where: the Preview's `/blocks/` pages and the editor's start screen, 390 and 1280 px, light and dark (at
   390 px the navigation bar under the header too). Do:
   compare with the demo. Expect: no visible change apart from what the step changes. Source: this spec, *Goal*.
9. **A theme setting.** Where: the Preview with a test theme whose `theme.json` has the `card-media-bottom-corners` switch. Do: set it
   Off in `style.json` under `themes.<id>`, then On. Expect: the card media's bottom corners square, then rounded. Source: section 6.
10. **Reset to theme.** Where: the Preview with a `shape` entry in `style.json`. Do: remove the section (what *Reset to theme* does).
   Expect: the theme's corners return. Source: section 4.
11. **A pack in the new layout.** Where: the Preview with a site pack in `src/icon-packs/<id>/outlined/`. Do: pick it and open a page
   with its icons. Expect: the pack's icons, filled ones from `-fill` files. Source: section 3.
12. **A category's and an app page's own header.** Where: a demo category file and the demo's app page naming a second header. Do:
   open both. Expect: the second header on each. Source: section 1.
13. **The menu at the end.** Where: a header with `menuSide: end`. Do: open a page at 390 px. Expect: the menu button at the end edge,
   as today. Source: section 1.
