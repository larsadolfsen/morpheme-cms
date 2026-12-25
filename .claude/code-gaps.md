# Code behind the docs: gaps for the implementation plan

Security points are kept outside the repository.

Checked 2026-12-15 against `main`. The docs are the source of truth, so none of this was changed in the docs. Method: every `mo-` class, `--mo-` token and `componentType` in `docs/components/` was looked up in `theme/`, `src/`, `lib/`, `worker/`, `site/`, `starter/` and `defaults/`. Nothing was run or rendered.

## Data model
- **Nothing in the code reads or writes `componentType`.** Every block, global and field page in `docs/components/*/data.md` depends on it. Searched: `src`, `lib`, `worker`, `theme`, `site`, `starter`, `defaults` (0 files).
- Not yet implemented as the docs describe: `ItemList` blocks with `view`/`componentType`, `ListItem` + `item`, `potentialAction` buttons, globals as `WPHeader`, `WPFooter`, `SiteNavigationElement` (`menu`, `mobile-menu`), `SpecialAnnouncement` (`notice`), form fields as `PropertyValueSpecification`, and `Message` rows.

## Class names
Superseded by the naming conventions page (docs/develop/naming.md, 2026-12-18): a variant is a `mo-block--modifier` and a runtime state is an `aria-*` or `data-*` attribute, so the "Docs" column below changed too (`mo-is-*` is gone from the docs). The full old-to-new list is `/mnt/project-files/naming/rename-list.md`.

The theme builds a variant as a base class plus a modifier. The docs name each variant after its Material 3 token set. Decide which one wins before implementing; the docs' names follow the MD3 + `mo-` rule more directly.

| Component | Docs | Code today | Code files |
| :--- | :--- | :--- | :--- |
| Card | `mo-elevated-card`, `mo-filled-card`, `mo-outlined-card` | `mo-card` + `mo-is-elevated`/`filled`/`outlined` | `theme/styles/cards.css`, `theme/styles/base.css` |
| Chip | `mo-assist-chip`, `mo-filter-chip`, `mo-input-chip`, `mo-suggestion-chip` | `mo-chip` + `mo-is-action`/`filter`/`input`/`suggestion` | `theme/styles/ui/chips.css` |
| Text field | `mo-filled-text-field`, `mo-outlined-text-field` | `mo-text-field` + `mo-is-filled`/`outlined` | `theme/styles/ui/text-field.css` |
| Tooltip | `mo-plain-tooltip`, `mo-rich-tooltip` | `mo-tooltip` + `mo-is-plain`/`rich` | `theme/styles/ui/tooltip.css`, `theme/ui/Tooltip.tsx` |
| Full-screen dialog | `mo-full-screen-dialog` | `mo-dialog mo-is-full-screen` | `theme/styles/ui/dialog.css` |
| App bar | `mo-app-bar` | `mo-top-app-bar` | `theme/styles/ui/top-app-bar.css` |
| Navigation rail | `mo-is-collapsed`, `mo-is-expanded`, `mo-is-modal` | `data-expanded` attribute, `mo-nav-rail__modal` | `theme/styles/ui/navigation-rail.css` |
| List | `mo-is-segmented` | `mo-list__segmented` | `theme/styles/lists.css` |
| Expandable list | `mo-is-expand` | `mo-list__expand` | `theme/styles/lists.css` |
| Date and time input | `mo-date-input`, `mo-time-input` | `mo-date-picker`, `mo-time-picker` (no input variant found) | `theme/styles/ui/pickers.css` |

## Missing in the code
- No CSS or markup found for: banner (`mo-banner`), form (`mo-form`), search app bar (`mo-is-search`), circular and linear progress (`mo-is-circular`, `mo-is-linear`).

## Tokens
The theme defines only a few tokens per component, in `theme/styles/tokens/material/comp/*.css` (31 files). The docs list the full Material 3 token sets. Columns: tokens declared in the component's docs, and how many of them are not defined anywhere in the code.

| Component | Declared in docs | Missing in code |
| :--- | :--- | :--- |
| app-bar | 81 | 74 |
| badge | 12 | 10 |
| bottom-sheet | 13 | 11 |
| button | 225 | 209 |
| button-group | 11 | 7 |
| card | 81 | 72 |
| carousel | 27 | 26 |
| checkbox | 81 | 80 |
| chip | 312 | 306 |
| date-picker | 216 | 214 |
| dialog | 94 | 75 |
| extended-fab | 41 | 41 |
| fab | 28 | 20 |
| fab-menu | 49 | 49 |
| form | 1 | 1 |
| icon-button | 121 | 114 |
| list | 14 | 8 |
| loading-indicator | 8 | 6 |
| menu | 143 | 130 |
| navigation-rail | 43 | 42 |
| progress-indicator | 38 | 34 |
| radio-button | 26 | 25 |
| search | 81 | 71 |
| side-sheet | 29 | 28 |
| slider | 95 | 82 |
| snackbar | 38 | 34 |
| split-button | 61 | 21 |
| steps | 9 | 6 |
| switch | 78 | 64 |
| table | 6 | 4 |
| tabs | 81 | 81 |
| text-field | 167 | 162 |
| time-picker | 192 | 170 |
| toolbar | 58 | 56 |
| tooltip | 48 | 42 |

## Editor (.claude/skills/editor/SKILL.md)
- The window-size switcher only previews (src/previewBreakpoints.ts, pagePreview.tsx); it does not edit `breakpoints`. Per-size editing, marked fields and Reset to inherited are missing.
- Header and footer are edited in forms (HeaderSettings.tsx, partPreview.tsx), not in place on the page; images, links and dates open in panels (Sheet.tsx, LinkSheet.tsx, BlockDialog.tsx) instead of being edited where they sit.
- Block settings open in sheets and dialogs (Sheet.tsx, BlockDialog.tsx) without the rule: standard side sheet from medium up, full-screen dialog on compact.
- An app can't register a modal side sheet opened from a header button (develop/apps.md 'A side sheet from an app'); no code exists for it, and only one modal at a time on compact needs to be enforced across rail and side sheet.
- Copy style / Paste style, passkey sign-in provider, and the bottom bar are not in code (.claude/skills/editor/SKILL.md, apps.md#the-auth-contract).
- The editor's main rail stays visible while a page is edited (src/ui.tsx MainRail); the spec hides it with a back button in the top app bar.

## Editor uses Morpheme components (audit, main bde6f076c, 2026-12-15)
Rule to add to .claude/skills/editor/SKILL.md once PR 1743 merges: the editor uses Morpheme components wherever possible.

Already Morpheme (via src/themeUi.ts, `Site*`, wrapped once in src/ui.tsx): no raw `<button>`/`<textarea>`/`<select>` in any .tsx. Wrapped: Button, IconButton, SplitButton, ButtonGroup, ChoiceGroup, Chip(Set), Card, List, Menu, Dialog, BottomSheet, SideSheet, NavigationRail and Drawer, TopAppBar, Tabs, Toolbar, TextField, Search, Checkbox, Radio, Switch, Slider, Date/Time picker, Fab/FabMenu, Snackbar, Carousel, Badge, Divider, Loading and Circular/Linear progress. Inline block views reuse theme/blocks (buttons, cards, carousel, imagegrid, notice, posts, testimonials, video).

Own UI that should be a Morpheme component (ui.tsx line, replacement):
- Tooltip: `useTooltip`, `.mo-editor-tooltip` (ui.tsx:353) -> theme/ui/Tooltip.tsx (`SiteTooltip` is exported in themeUi.ts but used only in the Parts sample, CommunicationParts.tsx:209).
- Notice (ui.tsx:928): it is a card. Remove the `Notice` wrapper and use the theme card (`SiteCard`) directly; its close button becomes the card's action. No separate notice component, and not Banner (the site-wide notice with `expires`).
- FoldSection (ui.tsx): stays as the section landmark of a form (`section[data-fold-section]`, the fixed Content heading, the divider, the `mo-editor-fold-section` and `mo-editor-section-body` classes); ~10 call sites, the spy in `formSections.ts` and ~25 screen-check selectors depend on it. It goes with the form screens in G5b (EntryForm is replaced by the page editor).
- CheckList (ui.tsx): ring and two groups stay; rows are plain list rows with the tone mark and the fix as supporting text (no fold, no checkbox: a check is a result, not a choice, and M3 has no read-only checkbox). Moves to the checklist block with G4.
- Select, Choice, PhoneField, MultiChoice, ChoiceField (ui.tsx:586, 1527, 4314, 4464, 4568): menus and sheets built by hand on `Menu`/`BottomSheet` -> Exposed dropdown menu (theme/ui/ExposedDropdownMenu.tsx; themeUi.ts exports `SiteExposedDropdownMenu` and `SiteTextFieldMenu`, ui.tsx does not use them) for single choice; multi choice and country picker have no component.
- ChipField (ui.tsx:1678): own typing logic -> Input chips in a Text field; check whether Chip covers it.
- Screen breadcrumbs (Screen.tsx:330): raw `<nav>`/`<a>` -> no Morpheme component and no Material 3 one; keep until a docs page exists.
- IconPicker, ColorWheel, ColorTiles, ColorSwatches, ScoreRing, CheckList: editor-only widgets; no Morpheme component. Keep, but build from `Site*` parts (ChoiceTile already is an icon button).
- Inline block views that rebuild theme markup instead of rendering the theme block: InlineSteps, InlineList (accordion), InlineTable (raw `<table>`), InlineExpand -> render theme/blocks/{steps,list,table,expand} views as the other Inline* files do.
- ProseMirror node views build `<button>`/`<span>` by hand (MarkdownEditor.tsx:871, 1299, 1396, 1747; blockRow.ts:109 uses `iconButtonClass`): block handles and block cards -> theme classes via the Button/IconButton class helpers; check each one is a real Morpheme look.
- Dialogs: ModalSheetSample/FullScreenDialogSample use theme classes on a raw `<dialog>`; fine as samples.

Exported in themeUi.ts but not used by a live editor screen: Tooltip, SplitButton (Parts page only), NavigationBar (bottom bar, see above). No theme/ui file: Banner, Expandable list.
Not checked: CSS in src/editor*.css (231 `.mo-editor-*` rules) for own restyling of theme components; per-screen use of `title=` attributes (172) as tooltips.

## Navigation bar and menu block (docs: components/navigation-bar, navigation-rail/expanded.md#as-a-block)
Checked theme/ui/NavigationBar.tsx and theme/styles/ui/navigation-bar.css against the live m3.material.io flexible navigation bar specs and scripts/m3-tokens.
- Active label color is on-surface (tokens file, navigation.css:24); spec: secondary. Active indicator is surface-container-high (:27); spec: secondary-container. Active icon/indicator text is on-surface (:28); spec: on-secondary-container.
- Vertical indicator is 4rem wide (css) and 3.5rem in the tokens file; spec 56dp wide, 32dp high. Horizontal icon-label gap is 0.5rem; spec 4dp. Vertical item between-space (6dp) and horizontal indicator padding (16dp) are named differently in the css.
- Pressed state uses the hover layer (opacity 0.08); spec: focus and pressed 0.1. Active and inactive items share one hover color in the css; the spec has separate active/inactive state-layer tokens.
- Open destination should show a filled icon and a bold label with outlined icons otherwise; the tsx draws one icon and bolds only the label.
- Token names mix `--mo-comp-navigation-bar-*` and `--mo-comp-nav-bar-*`; docs use `nav-bar` only. Layout classes are `mo-nav-bar__start`/`__auto` in code; docs say `mo-is-vertical`/`mo-is-horizontal`, chosen by window size, not by an `iconPosition` prop.
- No forced-colors rule for the bar (docs guarantee `Highlight`/`ButtonText`).
- Navigation drawer code (theme/ui/NavigationDrawer.tsx, navigationDrawerControl.ts) goes. The new `ExpandedNavigationRail` block (ItemList, `source: site:menu`, `nesting`, `tabs`) isn't in the block registry (src/standard) yet.
- The site renders no navigation rail (checked 2026-12-18, feature/editor e84250691, main, live demo HTML). Docs say the site's main menu is a modal expanded rail on compact and a rail beside the content from medium up (navigation-rail/overview.md, expanded.md `site:menu`); `lib/menu-layout.mjs` holds that rule but only the editor (src/MainMenu.tsx) uses it. The site uses Header.astro + MobileMenu.tsx (modal drawer) + header dropdowns.

## Web guidance batch (docs: switch, progress, menu, tabs, snackbar, dialog, table, carousel)
- Switch: code uses `role="switch"` on a checkbox; docs: native `switch` attribute plus a conditional `input-switch-polyfill`.
- Progress and loading indicator: code draws div/span `role="progressbar"`; docs: native `<progress>` (the circular ring is a `conic-gradient` on `<progress>`).
  - Probed in Chromium 158 (2026-12-16; Firefox and Safari not installed here, so not checked there): a native `<progress>` can draw the flat linear line with rounded ends, any thickness, a track or none, and a fill driven by `animation-timeline: scroll()` on `::-webkit-progress-value`. It cannot draw: the gap between the active indicator and the track (only a `border` in the container's colour fakes it, so it breaks on any other background), the wave, and an indeterminate bar (Chromium draws nothing; each engine needs its own pseudo-element styling). Native `<progress>` needs a decision on those before it replaces the div/SVG markup; wavy, thick and the gap stay as they are until then. The top app bar's bar stays on the shared `LinearProgressIndicator` for the same reason (its publish state is indeterminate).
- Menu: code uses `role="menu"/"menuitem"` and aria-expanded; docs: `commandfor` + `command="toggle-popover"`, `popover="auto"`, `focusgroup="menu nomemory"`, anchor positioning with flip fallbacks.
- Tabs (view tabs): code uses `role="tablist"`/`role="tab"` and `aria-controls`; docs: `focusgroup="tablist nomemory"`, `hidden="until-found"` panels with `beforematch`.
- Snackbar: code is `role="status"`; docs: `popover="manual"` in a Notifications region, announced with `ariaNotify()`, shown after a modal dialog closes.
- Dialogs and sheets: docs add `closedby`, `command="show-modal"`/`commandfor`, `overscroll-behavior: contain` on the dialog and `::backdrop`; code uses `showModal()` only.
- Carousel: docs say native scroll + CSS scroll snap, `overscroll-behavior-x: contain`, button controls and markers, a polite status region (check the code's carousel script).
- Table: sticky header row and first column in a named focusable region; component layout by container query (`foundations/layout.md#inside-a-component`).

## Docs gap: multilingual sites
One database per site is decided (shared storage is rejected on security grounds), so a site id on every row is not used. The docs describe one language per site (`inLanguage` on the `WebSite` row) and no translations. To add, in the docs first:
- Translations as rows in the same site, each with `inLanguage`, linked with `translationOfWork` (and `workTranslation` the other way)
- Per-language URLs, like `/da/pricing/`
- Per-language globals: `menu`, `footer`, `header` and the rest have one fixed `@id` today

## Single-site wording sweep
- Docs now say "in the default theme" / "a site's setting" instead of "the site uses". Code that hard-wires the rail, header or menu to one theme, or reads one site's choices as Morpheme's, should go through the theme and site settings.

## Backups and rollbacks (docs: develop/backups.md)
Nothing is built. The docs now describe:
- **Backup contract:** `list`, `create`, `restore` (returns the restore point that undoes it), restore points as `DataDownload`
- **Built-in host sources:** `d1-time-travel`, `turso-pitr`, `sqlite-file`, chosen with `backup` in `src/site/config.ts`
- **Encrypted exports:** AES-256-GCM per archive, wrapped by an RSA-OAEP public key held in `backupPublicKey`; the owner keeps the private key; a daily task; `backupsKept` (30)
- **Backup destination apps:** job `backup-destination`, no server code. The app declares `backupDestination` in `app.json` (`protocol` `s3`, `webdav` or `http`, `hosts`, `auth` with `oauth2` or credentials, and `requests` templates for `put`, `list`, `get`, `delete` with `{name}` and `{token}` only). The backup interface in the CMS makes the calls (Dropbox as the example); calls to undeclared hosts are refused; `secret: true` settings fields are hidden from the editor, browsers and the `apps` read scope. Third-party publishers are allowed
- **Permission and CLI:** the `backups` permission (admin only); `morpheme backup list|create|restore|key`
- **Editor:** Settings › Backups screen, and a History action on every document type (globals, templates and settings too)
- **Settings:** `revisionsKept` default 50, `backupsKept`, `backupPublicKey`
- **Checks:** after each `put` the backup contract lists to confirm name and size; monthly checksum check with `get`; `morpheme backup verify` restores into a scratch SQLite file; start screen warns after 2 days without a backup or 90 days without a test restore
- **Not specified yet:** templates for paged `list` answers and for archives over a service's single-upload limit (Dropbox 150 MB)

## Storage providers
- Docs: any app (job `storage-provider`, `storageProvider` in app.json) can connect a SQL database for content: `dialect`, `hosts`, `auth`, request templates `run` and `batch`. Morpheme's one storage implementation runs the ten operations on it; the provider runs no code. `batch` must be atomic. Permissions shown at install.
- Code: `lib/storage/storage.mjs` runs the ten operations on a connection (`run`, atomic `batch`); `lib/storage/connection.mjs` has the SQLite file and D1 connections. A `guard` table makes a racing save fail inside its batch. Still missing: the Turso connection, `storage.content` in `src/site/config.ts` naming a provider id, declared providers (HTTP templates), and a check that rejects a non-atomic `batch`.
- Gaps: media providers (not SQL), other SQL dialects, the provider check in `check:apps`.

## Email sender and media provider
- Docs: job `email-sender` (`emailSender`: hosts, auth, one `send` template; core sends only a note per new form message) and job `media-provider` (`mediaProvider`: put/delete/list/address, optional `transform` template with {path} {width} {height} {format} {quality} {fit}). Declared, no code; install shows permissions.
- Image resizing today: browser downsizes uploads to 2000 px WebP (`src/images.ts`); `scripts/responsive-images.mjs` (sharp, Node only) writes WebP 160/480/800/1200 at q78, a 20 px blur (to be removed: Lars, placeholders come from MD3) and a 1200x630 share image; `site/images.mjs` adds srcset to Markdown images only. Fixed widths ignore `columnSpan`/`breakpoints`; no AVIF; nothing for a database-backed site without a build.
- Code to build: sizes from `columnSpan`/`breakpoints`, AVIF, upload-time copies via media provider `put`, `transform` addresses, email sender in core, settings field `notify`.

## Image skeleton loader (found 2026-12-16)
- It exists on `feature/0.19.9`, NOT on main (main and feature/0.19.9 have diverged, 256 vs 269 commits): PR #1602 (`lib/imageLoading.mjs`, `lib/imageLoadingBuild.mjs`, `theme/styles/ui/skeleton.css`, `SkeletonLoader` from #1590). Every image sits in `<span class="mo-image-frame">`; the script marks it `mo-is-loading` only if the image hasn't arrived 200 ms after coming into view, `mo-is-loaded` or `mo-is-failed` after. Spec: `docs/superpowers/specs/2026-12-08-loading-states-design.md` (Lars, 8 Dec: the blur "looks like a mistake", use the skeleton loader).
- Docs: media.md describes it. Code on main still has the blur; port the skeleton from feature/0.19.9 before removing the blur.

## Non-Morpheme classes, tokens and custom code (audit of main bb8414c, 2026-12-16)
Rule (Lars, 2026-12-15/16): only Morpheme `mo-` component classes and `--mo-` tokens; custom code only as an active decision by Lars. Scope: the editor (`src/`) and the theme shell and shared CSS (`theme/`, outside content blocks; blocks are checked as each moves to the new data model, in another thread). Scripted: class and token extraction from `.css`, `.tsx`, `.ts`, `.astro`, `.mjs` (CSS comments stripped), compared with the 212 `mo-` classes and 2,974 `--mo-` tokens in `docs/`. Nothing rendered. "Not in docs" means the name is absent from `docs/`, which lists component base classes only, so it is a lead, not proof of a violation. Items marked (inferred) are my reading, not checked.

### What is clean (checked)
- No class selector in any `.css` outside `mo-`, except `.ProseMirror*` (the editor library's own) and three demo-app popup files (`demo/src/apps/*/popups/kind.css`: `.kind-box`, `.kind-note`, `.event-note`, `.event-note-text`).
- No `className`/`class` in `.tsx`/`.astro` outside `mo-`, except the same demo files (`kind-box`, `kind-note`, `event-note`) and short words that are props, not classes (`outlined`, `end`, `small`, …).
- No CSS custom property without `--mo-` (declared or `var()`), in `src`, `theme`, `pages`, `site`, `starter`, `defaults`, `worker`. One in-between name: `--mo-dialog-scroll` (not `--mo-sys-` or `--mo-comp-`).
- No Tailwind (`check:tailwind`: 0 files). `check:css-values` and `check:colors` pass.

### Why the existing checks did not catch the rest
- `scripts/check-m3-names.mjs` passes any `mo-editor-*` class (649) and any `--mo-comp-editor-*` token (28) as "the editor's, outside Material 3", plus a hand list `scripts/m3-names.ours.mjs` (254 token entries, 61 class entries), plus every `mo-block-*`, `mo-is-*`, `mo-has-*` and `mo-type-*`. Its report today: "Classes (1488): 360 m3, 244 ours, 161 block, 609 editor, 114 state, 0 unknown." So a custom component named `mo-editor-x` can never fail. Fix: drop the editor exemption and the "ours" list, and fail on any class or token that `docs/` does not name.
- `check:editor-colors` allows `--mo-comp-editor-status-*` and `--mo-comp-google-*` colours by name.

### 1. Editor: `mo-editor-*` is a parallel design system (src/)
- 646 `mo-editor-*` class roots (649 with elements), none in `docs/`; 6,205 lines in `src/editor*.css` (editor.css 1,941, editor-settings 1,467, editor-ui 958, editor-forms 733, editor-screens 656, editor-rest 433). Most are layout and spacing for screens (`mo-editor-screen-*`, `-settings-*`, `-library-*`, `-field-*`, `-sheet-*`), i.e. one-off CSS around the Morpheme components. Spacing helpers named like utilities: `mo-editor-stack-{50..300}`, `-rhythm-{150..300}`, `-gapped-*`, `-flow-1…10`, `-push-end`, `-grow`, `-hidden`-style names (`-invisible`, `-wrap-anywhere`, `-break-all`).
- Docs to follow: `docs/foundations/layout/` (scaffold, grids-spacing, breakpoints) and `docs/styles/spacing.md` for layout and spacing; the component pages in `docs/components/` for parts. Decision for Lars: what replaces screen layout (a shell layout class set in the theme, documented), since the rule leaves no room for per-screen CSS.
- 28 `--mo-comp-editor-*` tokens, none in docs: `empty-text frame-line frame-outset gap-text pad-x pad-y rhythm-150…500 section-gap section-pad sheet-tall visual-bottom/left/scale/top status-{good,average,bad}(-surface,-text)`. 143 more undocumented `--mo-comp-*` names are read in `src/` (shadows and gaps such as `--mo-comp-card-gap`, `--mo-comp-carousel-*`, `--mo-comp-bottom-sheet-*`), because the docs do not list them.
- Custom components that rebuild something Material 3 or `docs/` has (inferred from names and the tsx, not rendered):
  - `mo-editor-tooltip` (`ui.tsx:383`, a `role="tooltip"` popover): `mo-plain-tooltip`. Already in code-gaps above.
  - `mo-editor-build-progress` (`BuildProgress.tsx:23`) and `mo-editor-comm-progress` (`CommunicationParts.tsx:148`): progress indicator or a snackbar. The build strip is fixed in another thread (skipped).
  - `mo-editor-score-ring*`: a ring drawn by hand; docs have the circular progress indicator on native `<progress>`.
  - `mo-editor-wheel*`, `-hue-*`, `-shade-*`, `-swatch*`, `-color-*`: colour picker. approved custom part (Lars, 2026-12-16). `ui.tsx:652,676` give the shade and hue sliders `role="slider"` on a `<div>` with inline `#000`, `#fff`, `#f00 … #f0f` gradients.
  - `PreviewScreen.tsx:82`: window-width handle is a `<div role="slider">`; docs sliders use a native `<input type="range">` (inferred; check docs/components/slider).
  - `mo-editor-fold-*` (accordion), `mo-editor-notice-*`, `mo-editor-sheet-*`, `mo-editor-main-drawer-*`, `mo-editor-tools-*`, `mo-editor-widget-*`, `mo-editor-icon-picker-*`, `mo-editor-fab`, `mo-editor-close-button`, `mo-editor-divider`, `mo-editor-menu*`, `mo-editor-side-sheet`, `mo-editor-dialog-*`, `mo-editor-lightbox-image`: each looks like a restyle or copy of an existing component (expandable list, banner, bottom/side sheet, navigation drawer or rail, toolbar, card, icon button, FAB, divider, menu, side sheet, dialog, lightbox). Needs a per-item check against the component page; the earlier editor audit above lists the TSX side.
  - A component gallery lives inside the editor (`src/ComponentGallery.tsx`, `BlockParts.tsx:75`, and `mo-editor-parts-*`, `-contain-*`, `-comm-*`, `-sample-*`, 113 class uses in `src/editor*.css`). CLAUDE.md says component test pages belong only in the demo build (inferred conflict; I did not check where it is reachable).
- Inline styles: 28 `style={{` in `src/` (ui.tsx 18, CropView 4, PartsShown 3, PreviewScreen 2, appScope 1). Two carry raw colours (above). 0 carry raw px, rem or ms.
- Raw hex in `src` code: `Parts.tsx:146,147,326` (sample colours), `ui.tsx:2303,2466` (black or white text by contrast), `examples.ts:10` (sample SVG).
- Raw values in `src/*.css` (comments stripped): `editor-ui.css` swatch `border: 3px solid #fff` and `rgb(128 128 …)`, `transition-duration: 150ms` and `cubic-bezier(0.4, 0, 0.2, 1)`; `editor.css` opacity `0.55` twice; status colours `#0cce6b #ffa400 #ff4e42` and text colours (PageSpeed ratings, allowed by name in `check-editor-colors`), and 10 `--mo-comp-google-*` hex colours (search-result preview). Motion should read `--mo-sys-motion-*`; these two are the only literal durations in `src`.

### 2. Theme shell and shared CSS (theme/, outside blocks)
Classes not in `docs/` (116 roots). Already known renames (`mo-card`→`mo-*-card`, `mo-chip`, `mo-text-field`, `mo-top-app-bar`, `mo-tooltip`, `mo-navigation-drawer`, `mo-linear/circular-progress-indicator`) are in the Class names table above and left out here. The rest, by kind:
- **Layout utilities** (`theme/styles/layout.css`): `mo-row`, `mo-row-between/end/start/wrap`, `mo-stack`, `mo-grid`, `mo-grid-2/3/4`, `mo-center`, `mo-cover`, `mo-fill`, `mo-contents`, `mo-hidden`, `mo-keep`, `mo-clamp-2`, `mo-truncate`. Not in docs; no Material 3 equivalent. Follow `docs/foundations/layout/` (scaffold, grids-spacing, breakpoints); needs a docs decision (document them or replace with window-size layout classes).
- **Elevation helpers** (`elevation.css`): `mo-elevation-0…3`, `mo-elevated-1…3`. M3 has elevation tokens (`--mo-sys-elevation-level*`), not classes; docs `styles/elevation.md`.
- **Page shell** (`site-page.css`, `site-header.css`, `site-blog.css`, `site-logo-post.css`, `site-popups.css`): `mo-page`, `mo-page-header/-heading/-section/-title`, `mo-body`, `mo-main`, `mo-container`, `mo-section`, `mo-section-heading`, `mo-text-section`, `mo-text-whole`, `mo-text-after-heading`, `mo-space-first/near/next`, `mo-flush-top`, `mo-skip-link`, `mo-back-link`, `mo-arrow-link`, `mo-header`, `mo-mobile-nav`, `mo-drawer`, `mo-logo*`, `mo-post*`, `mo-blog*`, `mo-related`, `mo-share`, `mo-popup*`, `mo-cookie`, `mo-action-bar`, `mo-hero`, `mo-home`, `mo-new`, `mo-not-found`, `mo-markdown`, `mo-prose`, `mo-placed-block`, `mo-end-block`, `mo-app`, `mo-js`, `mo-ui-components`. Page-specific CSS with no component page (`docs/components/` has `footer` and `app-bar`, nothing for header, post, blog, logo, popup). Docs first: which of these are components (app bar, footer, banner, cards) and which go.
- **Own components with no docs page**: `mo-avatar`, `mo-skeleton*`, `mo-setting-list/-row`, `mo-select`, `mo-dropdown-menu`, `mo-choice-group`, `mo-ripple`, `mo-image-frame`, `mo-site-picture`, `mo-staggered-grid`, `mo-lateral*`, `mo-transition-*`. M3 has none of these as components except the ripple (state layer) and the exposed dropdown menu (M3 names it); the rest need Lars's yes or removal.
- **Raw values in shared CSS** (comments stripped, token files excluded): `theme/styles/ui/` 872 lengths, `theme/styles/` 663, `src/` 306 (counts of px/rem/em literals; many are spec dp values inside component CSS, so I did not count them as violations; decided 2026-12-16: spacing tokens, see section 3). Clearer cases:
  - Durations and easing: `site-blog.css` `0.15s` and `cubic-bezier(0.4,0,0.2,1)`; `ui/card.css` `0.3s`; `ui/fab-menu.css` `30/60/90/120ms` delays; `ui/progress-indicators.css` 1.15s to 3s; `ui/ripple.css` `450ms`, `375ms`, `105ms`, `cubic-bezier(0.2,0,0,1)`; `ui/reduced-motion.css` `6s`, `3.3s`, `105ms`; `ui/loading-indicator.css` `4.55s`. M3 motion tokens exist (`--mo-sys-motion-*`).
  - Colours: `blocks/prose.css` `#000`/`#fff`/`rgb(0 0 0 / …)` overlays on image text and `drop-shadow`; `blocks/testimonial.css` mask `#000`; `cards.css` and `blocks/carousel.css` `0 0 #0000`.
  - Opacity literals: `ui/buttons.css` 0.6 and `ui/pickers.css` 0.35 on disabled; `ui/menus.css` 0.6; `blocks/panel.css` 0.9; `material/block-looks.css` 0.5. M3 disabled content is 38 % (inferred; not checked against docs/styles).
  - `z-index`: 52 literals (theme `ui` 19, `theme/styles` 12, `src` 21); no z-index token in docs (inferred).
- **Non-`mo-` names**: 28 `@keyframes` (`editor-rise`, `editor-enter`, `ripple-grow`, `ripple-in`, `button-busy-*`, `dialog-scrim-in`, `dialog-header-on-scroll`, `lightbox-image-in`, `loading-indicator-*`, `navigation-rail-scrim-in`, `date-picker-in`, `search-view-in`, the 9 `*-progress-indicator-*`). Decided 2026-12-16: they count, rename to `mo-`.
- **Roles on non-native elements in the theme**: `theme/ui/LoadingIndicator.tsx:12` is a `<span role="progressbar">`; the other web-guidance items (switch, menu, tabs, snackbar, dialogs) are in "Web guidance batch" above.

### 3. Decisions (Lars, 2026-12-16, relayed by the coordinator) and fix order
- **Colour picker and score ring:** kept as approved custom parts (`mo-editor-wheel*`, `-hue-*`, `-shade-*`, `-swatch*`, `-color-*`, `-score-ring*` and their sliders). They stay custom, but still `mo-` class names and `--mo-` tokens only, with no raw values (Lars, 2026-12-16): the inline `#000`, `#fff` and `#f00 … #f0f` gradients at `ui.tsx:652,676`, the swatch `3px solid #fff` and `rgb(128 128 …)` in `editor-ui.css`, and the `px` and `ms` literals in their CSS move to tokens. They go on the name check's allowlist with a one-line reason each, and the allowlist covers names only, not values. Every other custom editor part stays a violation until Lars approves it.
- **Layout helpers** (`mo-row`, `mo-stack`, `mo-grid`, `mo-center`, …, spacing helpers): documented under a new Layout section structured like Material 3's, being written in another thread. Code follows that page; `mo-editor-stack-*`, `-rhythm-*`, `-gapped-*`, `-flow-*` go with it.
- **Name check:** `check-m3-names` fails on any class or token that `docs/` does not name, with the allowlist above. The `mo-editor-*` and `--mo-comp-editor-*` exemptions and `scripts/m3-names.ours.mjs` go.
- **Value policy:** no hard-coded design values. dp lengths in component CSS become spacing tokens; structural values stay allowed. So the ~1,800 length literals in section 2 are in scope for conversion, minus structural ones (0, 100%, `auto`, aspect ratios, grid structure; which count as structural is not yet listed). Durations, easing, colours, opacity and z-index literals above are violations.
- **Animation names:** fall under the `mo-` rule. The 28 non-`mo-` `@keyframes` get renamed.
- **Order:**
  1. Strengthen `check-m3-names` (with the allowlist), so the list is enforced.
  2. Layout section in the docs; then the shell and editor classes follow it.
  3. Editor screens, one per PR, onto Morpheme components and documented layout classes.
  4. Value sweep: lengths, durations, easing, colours, opacity, z-index to tokens; `@keyframes` renames.
  No code changed in this audit.

## Layout classes against the new layout docs (2026-12-16, branch docs/layout)
Docs: `docs/foundations/layout/` mirrors m3.material.io's Layout tree (overview, scaffold, grids-spacing, breakpoints, canonical examples, RTL). Names in the docs are proposals the code must follow; they need Lars's yes.

### Renamed to MD3 terms (documented in scaffold/overview.md)
| Code today | Docs name |
| :--- | :--- |
| `mo-body` | `mo-scaffold` (column, `min-block-size: 100dvh`) |
| `mo-main`, `mo-page__content` | `mo-scaffold__panes` |
| `mo-page__text` | `mo-pane` |
| `mo-page__side`, `mo-has-side`, `data-side` | `mo-pane mo-is-fixed mo-is-supporting`; side by leading/trailing, not left/right |
| `mo-header`, `mo-header__*` | `mo-app-bar` (docs/components/app-bar) |
| `mo-mobile-nav`, `mo-drawer`, `mo-navigation-drawer` | `mo-nav-rail mo-is-modal mo-is-expanded` (docs/components/navigation-rail); MD3 has no drawer |
| `mo-footer` | stays (Morpheme's own component) |
| `mo-grid-2/3/4` (1/2/3/4 equal columns at 600/840/1200) | the 4/8/12-column grid with `columnSpan` (grids-spacing/grids.md); no class names for columns or span yet |

### No MD3 equivalent: candidates for replacement, not documented
- Layout helpers (`layout.css`): `mo-row*`, `mo-stack`, `mo-center`, `mo-fill`, `mo-keep`, `mo-cover`, `mo-contents`, `mo-hidden`, `mo-truncate`, `mo-clamp-2`. Docs say an app uses no utility classes; replace each use by the component's own layout with tokens and gap. `mo-visually-hidden` and `mo-skip-link` are accessibility parts: keep, document on the accessibility page.
- Page parts with no component page: `mo-container` (max 72rem plus gutter; MD3 has margins, no container), `mo-section*`, `mo-page-header*`, `mo-page-heading*`, `mo-page-section*`, `mo-page-title`, `mo-text-section`, `mo-text-whole`, `mo-text-after-heading`, `mo-space-first/near/next`, `mo-flush-top`, `mo-end-block`, `mo-markdown`, `mo-prose`, `mo-placed-block`, `mo-back-link`, `mo-arrow-link`, `mo-hero`, `mo-home*`, `mo-new*`, `mo-not-found`. Candidates: text styles (typescale tokens), spacing tokens, `mo-button` text variant.
- `mo-logo*` (brand mark in the header): no MD3 part; belongs to the app bar's leading slot.
- `mo-popup*`, `mo-cookie*`, `mo-action-bar`: dialog, bottom sheet, banner and Cookie banner app; no layout class needed.
- `mo-post*`, `mo-blog*`, `mo-related`, `mo-share`: Blog app (moves out of core); the app's own docs, not layout.
- Tokens with no MD3 name: `--mo-comp-theme-page-gutter(-large)`, `-section-space(-large)`, `-side-width`, `-side-gap`, `-title-size*`, `--mo-comp-block-text-measure-min/max`, `--mo-comp-row/stack/grid/center-*`. MD3 has margin 16 (compact) / 24 (medium up), spacer 24, fixed pane 360 (expanded) / 412 (large up). Docs list the token names as missing.
- Raw values in the shell CSS: `4rem` header height, `72rem`, `6rem` sticky top, `9.25rem` scroll padding, `3rem/5rem/7rem` spacers, `1.5rem`, `0.75rem`.
- Breakpoints are `37.5rem/52.5rem/75rem` in media queries, matching 600/840/1200px; extra-large (`100rem`) is not used anywhere. Shell uses `@media`, not `@container`; docs say panes are containers (`container-type: inline-size`) and components use `@container`.

### Behaviour differences found while writing
- Sidebar: code places it beside the text from medium (37.5rem). MD3 supporting pane (docs) is below the text on compact and medium, beside from expanded, fixed 360px expanded / 412px large+. Docs follow MD3; the code must change.
- Sidebar placement is `sidebar-left` (physical); docs need leading/trailing for RTL.
- Density: code has `--mo-sys-density*` and `data-density` Small (-1) and Medium (0), no Large; docs describe the 0 to -3 scale and the 48px target; token name not decided.
- `table/data.md` says every table is a data table; the old layout page said a pasted table stays Markdown. Kept the table page; unresolved.

### Docs gaps: Foundations pages still missing (compared with m3.material.io's Foundations menu, 2026-12-16)
Not written yet. Moved in PR 1792: data-model, content-types, media, security and performance now live in `docs/develop/`.
- Foundations overview (`/foundations`): `material-3.md` partly covers it
- Accessibility sub-pages: overview and principles, assistive technology, designing, color contrast, writing (today one `accessibility.md`)
- Building for all: user needs, co-design
- Content design sub-pages: alt text, global writing, notifications, style guide (today one `content-design.md`)
- Customizing Material (`develop/themes.md` partly covers it)
- Devices: desktop (with its own layout page), watches, XR (design, components)
- Interaction: gestures, inputs, selection, states (with state layers)
- Usability: overview, applying M3 Expressive
- Material A-Z: the glossary
- Code gap: sidebar placement. The template stores `sidebar-left` (physical, `data-side`); the layout docs need leading/trailing for RTL, and the supporting pane below the text on compact and medium, beside it from expanded (code: beside from medium).

## Carousel on the model (2026-12-16)
- Stored as `ItemList` with `componentType` from `layout` (`MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel` for `multiAspectRatio`, `HeroCarousel`, `CenterAlignedHeroCarousel` for `centerAligned`, `FullScreenCarousel`). A carousel without `layout` is read as `multi-browse`. `design`, `color`, `ratio`, `header`, `lightbox`... pass through under their old names; `breakpoints`, `columnSpan` not there yet.
- Table: the docs store rows as entries (`name` = first column, other columns `additionalProperty` with the header as `name`), but the code stores `rows` as arrays and the first column's header has no place in the docs. Decide before converting. Tabs: the code's `tabs` block is a row of page links, the docs' Tabs are the mobile menu (`SiteNavigationElement`): not the same thing.

## Tabs on the model (2026-12-16)
- Lars: Tabs is one component that links pages or switches content, depending on the block it is in; in the header it links pages. The code's Tabs block (a row of page links) is the page mode and is on the model: `ItemList` `PrimaryTabs`, each tab a `ListItem` with `name` (the label), `icon` and `item` `{ '@type': 'WebPage', url }`. The docs' `item` is an `@id` reference to a page: the code stores the path until pages have `@id`s (content-in-database slice). No `SecondaryTabs` in code. The content-switching block (tabs with panels) has no docs data or code yet (listed under "What's missing" on the Tabs overview).
- Tabs (Lars, 2026-12-16): Tabs is a component blocks use, not a block of its own. Docs: an `ItemList` with `componentType` `PrimaryTabs`/`SecondaryTabs`; a tab is a link (`item` is a page) or a panel (`item` is a `WebPageElement` with Markdown `text` and `::block` lines). Code: Tabs is still its own block type in the registry. Retire it when every list-like block folds into one shared `ItemList` block chosen by `componentType` (the insert menu offers each `componentType` as its own choice); panel tabs come with that block. Header menu-set tabs are the `mobile-menu`/menu globals, not this block.

## Buttons on the model (2026-12-16)
- Stored as `ItemList`: `StandardButtonGroup`, or the entry's own `componentType` for one button; each button a `ListItem` with `componentType` from `kind` (`FilledButton`, `FilledTonalButton`, `OutlinedButton`, `TextButton`, `ElevatedButton`), `icon`, and `item` `Thing` with `name` and `url`. A missing kind is stored as `FilledButton`.
- The Buttons block's own site-wide targets (`to`: booking, phone, …, and `open`) have no place in the docs' button entry. They stay on the `ListItem` as extra fields. Decide with Lars whether a button's target is a `url` (`tel:`, `mailto:`, a booking path) or a site-wide setting.
- The group is drawn as `mo-button-group mo-is-standard` with `role="group"`. The docs name it with `aria-labelledby` on the heading right above the block; the code has no way to know that heading yet (accessibility comes later in the base theme). `.mo-block-buttons` stays for the button rows in panels, price cards and pop-ups, which are not the Buttons block.
- `ConnectedButtonGroup` has no setting in the editor yet.

## Video on the model (2026-12-16)
- Stored as `ItemList` with one `ListItem` whose `item` is the `VideoObject` (`name`, `embedUrl`, `thumbnailUrl`), as `develop/media.md` says; the block's `url` is the writer's address, read back as the page address (`watch?v=`, `vimeo.com/id`). `thumbnailUrl` is the thumbnail path (an `ImageObject` with `description` when there is alt text), not yet a media record `@id`.
- Resolved in the docs (PR on `claude/docs-video`): a video block uses a card's `componentType` (`FilledCard`), its entry's `item` is the `VideoObject`; `item.video` is for a card about something else that has a video. Both pages cross-link.
- Markup unchanged: the facade is `mo-block-video__facade*` (custom classes and `prose.css` rules). The docs say a card with only a video shows only its media, with a play button and the thumbnail, but give no markup for the play button, the no-JS link or the loaded player. The facade moves onto the card when blocks become one shared `ItemList` block, and needs that markup in the card docs first.

## Cards markup and tokens (2026-12-16, PR on `claude/cards-markup`)
- Done: class names `mo-<kind>-card` and parts `mo-<kind>-card__*`; shape, container color and outline width read per kind.
- Open: the list is a `ul` of `li` that is not named by the heading above (`aria-labelledby`); `--mo-comp-card-padding`, `-gap`, `-media-gap`, `-text-gap`, `-action-gap` and the typography tokens are Morpheme's own, the docs list only Material 3's; disabled, focus and pressed tokens of the three kinds are not read; the docs' `moreText` action area and `mo-block-cards__card` link card are drawn by the block, but the filled card's colours per section (`mo-block-cards__primary`) are not in the docs.

## Expandable list markup (2026-12-16, PR on `claude/list-markup`)
- Classes follow `docs/components/expandable-list/*`: `mo-list__expand` -> `mo-is-expand`, `mo-block-accordion__segmented` -> `mo-is-segmented`. Computed styles on /blocks/lists/ identical to before (438 elements, 375 and 1280 px).
- Gap: the generic `.mo-is-segmented` rules now reach the expandable list too; its surface is kept with `--mo-comp-list-list-item-segmented-container-color` set on `.mo-is-expand.mo-is-segmented`. A later pass should fold the expand-only tokens into the list tokens.
- Standard list still carries duplicate `mo-is-not-prose` and `mo-list__dividers-none` on segmented lists; not in the docs.

## Table on the data model (2026-12-16, PR on `claude/table-data`)
- Lars: the first column acts as row headers and has its own header text; a table must switch to cards by changing `componentType` only, so data lives in the entries' own properties. Stored: block `firstColumnHeader` (our own name; schema.org has none), entry = `ListItem` > `item` `Thing` with `name` (first cell) and `additionalProperty` `PropertyValue{name: column header, value}`. A plain-number cell is stored as a JSON number: the type travels with the value.
- Adapter in `lib/itemList.mjs` (`tableBlock`): flat `header`/`rows`/`striped`/`columns` (own alignment) for the editor and view. Rendered table HTML on /blocks/tables/ and /blocks/section-colours/ identical to before.
- Gaps: the view still draws the first column as `td` (docs: `th scope="row"`, accessibility later). A header row with no body rows loses the extra column names (they live in the entries). Headers match cells by position. `sortable`, `source`, `numberOfItems` and the price/description/action columns are in the docs but not drawn by the table view yet.

## Item types (2026-12-16, PR on `claude/item-types`)
- Lars approved: the item's `@type` decides what a display adds by default; the type can be changed in settings and through the MCP. Docs: `develop/content-types.md` (What a display shows, Change the type).
- Code: `lib/itemList.mjs` keeps `itemType` and `itemData` (the item's other schema.org fields) in the flat entry; `lib/itemFacts.mjs` turns them into short texts; cards add them to the subhead and list rows to the supporting text, joined with " · ". Demo: /blocks/item-types/.
- Gaps: the settings control and the MCP tool to change `@type` are not built. The table does not show the type's fields as columns yet. Event times show the written clock time with no zone name and no "in your time" line (docs: Event times). Review's rating, aggregate ratings, `Service`/`Event` `offers` with several offers, and `author` as a reference are not shown. The editor's entry forms may drop `itemType`/`itemData` when an entry is edited: unchecked.

## Products app replaces price cards (2026-12-16, Lars, docs in PR 1807)
- Lars: rename price cards to products; a Products app supports all kinds of items; any display shows them through the item-type defaults. Docs: `docs/apps/products.md` (content types `Product` and `Service`, job `products`, no block of its own), `develop/apps.md` line on apps that are not core.
- Build it in the slot where price cards were going to move: `morpheme-apps` (built), `morpheme-appstore` (published). The block code and the demo page were removed ahead of the app (Lars 2026-12-20, PR 2003).
- What price cards do that the plan does not cover yet (docs: What's missing, Open questions): a highlighted plan with a badge, a list of what each plan includes (check list), the price as the card's headline, a price that is text ("Free", "Contact us", "from 9"), at most 4 plans side by side with one button each. A `Product` has no field for the highlight, the badge or the included list; suggestions: highlight via the entry's `containerColor`, included list as Markdown in `description` or `additionalProperty`, but undecided.

## One gateway (2026-12-16, branch `feature/one-gateway`)
- Lars: one gateway per site, not six. One API with a namespace per contract (`gateway.storage.*`, `media`, `auth`, `backup`, `deploy`, `email`, `api`); one enforcement layer for permissions (as declared at install), secrets, logging and rate limits. Docs: `develop/gateway.md`, `apps.md#the-gateway`, the contract sections in `data.md`, `apps.md` and `backups.md`. Decisions in `.claude/decisions.md` (Storage).
- Code: build `gateway` as one module (`@morphemecms/cms/gateway`) that the CMS, the editor, the MCP server and apps' server code all call. No per-provider code in the CMS: remove any built-in provider code and ship it as store apps (`morpheme-apps`): D1, SQLite file, Turso, R2, S3, folder, GitHub sign-in, Cloudflare host and its restore points.
- Fixed shape: every operation returns what its table says; failures are `denied`, `rate-limited`, `conflict` (only `storage.save`) or `failed` with `error.message`. No provider error reaches the CMS.
- `gateway.api.fetch`: `host` (must be in the app's `hosts`), `path`, `query`, `method`, `headers` (no `Authorization`, `Cookie`, `Host`), `body`, `secret`, `secretHeader`; returns `ok`, `status`, `headers` (no `Set-Cookie`), `body`, `error`. The gateway adds the secret, follows no redirect to an undeclared host, and refuses an app with the role `plugin`.
- `app.json`: new top-level `hosts` (connectors only), next to `csp`.
- Logging: one line per call (app, contract, operation, host, result, duration), never a body, header or secret; the app's page in the editor shows recent failures.
- Rate limits: per app, per contract, per host. Open question: may the admin lower an app's limit?
- Not covered yet: request signing and OAuth 2 refresh for `api.fetch`, streaming bodies.
- Renamed anchors, for anything that links to them: `#storage-gateway` → `#storage-contract`, `#the-deploy-gateway` → `#the-deploy-contract`, `#the-auth-gateway` → `#the-auth-contract`, `#the-backup-gateway` → `#the-backup-contract`. Config keys are unchanged (`storage`, `deploy`, `signIn`, `backup`).

## Item type setting (settings control)
- Built: a Type select plus the type's fields (price, currency, unit, start date, location, publish date, author) on the entries of cards, carousel and list rows. Stored as schema.org (`offers`, `startDate`, `location`, `datePublished`, `author`).
- Not built: the control for steps, expandable list, tabs and buttons.
- MCP: the server is read-only today. Changing a type through the MCP is `save_content` with the new `@type` (documented in build-with-ai). It waits on the storage gateway write path. No separate tool added.

## Steps markup and tokens
- Done: steps CSS reads the list item's leading avatar (`--mo-comp-list-list-item-leading-avatar-size/-shape/-color/-label-color`), label and supporting text colours, `between-space`, and the divider's thickness and colour, as `docs/components/steps/code.md` says. Raw rem values for the number, gap and line are gone. The number is 40 px (was 48).
- In a section on a colour the number sits on surface-container-high with a primary label (the avatar tokens are overridden for those sections), because the primary container equals the section's own colour there.
- Gap: `.mo-avatar` still reads `--mo-comp-avatar-*`, not the list-item names. The title keeps title-large and the text no longer has a 6 px top margin (M3 list items stack label and supporting text without a gap).
- Gap: `--mo-comp-block-step-gap` (2.5rem) and the 2.5rem fallbacks are Morpheme's own values, not an M3 token.

## Carousel markup and tokens
- Checked: the rendered classes match `docs/components/carousel/code.md` (`mo-carousel`, variant classes, `__items`, `__item`, `__item-mask`, `mo-block-carousel__item`, nav buttons, show all).
- Done: the item's hover, focus and pressed state layers and the focus indicator read the documented `--mo-comp-carousel-item-*` tokens (material theme fills them with M3's values). `--mo-comp-carousel-item-surface` is renamed `--mo-comp-carousel-item-container-color` (the docs' name); the material theme does not fill it, so an item without media keeps the block tint (M3 prints `surface`, which would hide it on the page).
- Gap: the docs list M3's full item token set. Not read by any CSS yet: `container-elevation`, `container-shadow-color`, `container-surface-tint-layer-color`, `hover/focus/pressed-container-elevation`, all `with-outline-*` and `disabled-*`. An image item has no surface, outline, elevation or disabled state in the code. Decision needed: trim these from the docs, or build the outlined/elevated item.
- Gap: non-M3 token names the code reads and the docs don't list: `--mo-comp-carousel-gap`, `-contained-gap`, `-height`, `-full-screen-height`, `-large-item-width`, `-small-item-min-width/-max-width`, `-bleed`, `-inset`, `-dot-*`.
- Gap (accessibility, later): items carry `aria-roledescription="item"`, the docs say `slide` with a label like "1 of 2" and a polite status region.

## Cards: padding, divider, elevated colour (2026-12-16, Lars: "card padding is wrong", "elevated background is wrong")
- Measured on the built demo at 411 px: card padding 16 dp left and right (M3 Specs: 16 dp), 8 dp between cards (M3: 8 dp max), 12 dp corners. These match.
- Fixed: a text button first in the actions row stood in by its own 16 dp padding, so "Read more" started 16 dp right of the card's text. It is now pulled out by `--mo-comp-button-inline`, as the list blocks already do; M3 Specs: label text start-aligned.
- Kept: the divider above the buttons runs the card's full width. M3 Divider guidelines: "Full-width dividers can also separate interactive areas from non-interactive areas" (Cards guidelines: inset dividers for related content, full-width for expandable). Open: if Lars wants it inset, `--mo-comp-divider-inset` (16 dp) exists.
- Elevated colour checked: container is `surface-container-low` (M3 token md.comp.elevated-card.container.color), elevation level 1. With the 2025 colours dark is #101418 on a page `surface` #0c0e11 (1.04:1); light #f1f4f9 on #f8f9fd. The shadow is M3's level 1 and invisible on near-black. Any more edge in dark is a deviation and needs Lars's yes (outline hook `--mo-comp-card-elevated-line` exists, unused).
- FAB: rest level 3, hover 4 (M3). The level 1 / 2 pair in tokens/material/comp/fab.css is the navigation drawer's lowered FAB (M3 lowered: level 1, hover 2), so nothing to fix.
- Gap: the vertical gaps inside a card (text to buttons 16 dp, headline gaps) are Morpheme's own; M3 prints only the horizontal padding and the 8 dp between cards.

## Table shows a type's fields as columns
- Done: `after` keeps `typed` per row (name, type, flat fields), the view adds one column per field a type adds (docs: table/data.md, Fields). The editor keeps each row's type by name on save and never saves the derived columns.
- Gap: the table editor still saves only name and `additionalProperty` per row, so `description`, `disambiguatingDescription`, `url`, `image`, `potentialAction` and non-simple `offers` of a stored entry are dropped on any table save, although the docs list description, subhead, media and buttons as columns. Needs the table editor to keep the rest of each entry, or to show those columns.
- Gap: the docs' Fields table lists price and unit as separate columns; the code shows them as "Price" and "Per", unit only when some entry has one.
- Filled card colour (2026-12-16, colour-pairs): docs say `containerColor` on each `ListItem` (docs/develop/data-model.md#color-pairs, docs/components/card/data.md). The code keeps one `color` on the cards block and the carousel (src/standard/cards/index.tsx, src/containerColor.ts), now taking the 23 container colours. Moving it to a per-entry `containerColor` belongs to the data-model work on ItemList.

## Ideas from the Prismic analysis (2026-12-17, approved by Lars: "All")
Docs for these are in the thread's PR into `feature/ai-workflow` (pages: `develop/languages.md`, `content-checks.md`, `wordpress-import.md`; sections in `data-model.md#change-sets`, `content-types.md#automations`, `build-with-ai.md`). Checked in `morpheme-cms` at 9e1cdfe (main), 2026-12-17. Releases follow the plan in memory (0.19.9 data model in files; 0.20.0 gateway, content in the database, media gateway, built-in apps in the store). The numbers after 0.20 are suggestions, not decisions.

| # | Idea | Docs say | Code today | Suggested release |
| :--- | :--- | :--- | :--- | :--- |
| 0 | MCP write tools (prerequisite for 1, 2, 3, 6) | `save_content`, `publish_content`, `archive_content`, `restore_content`, `upload_media`, `save_app`, `save_theme` (build-with-ai.md) | `worker/mcp.js` has only `site_info`, `list_content`, `read_content`, `list_apps`, `read_app_settings`; `worker/mcp.test.mjs` asserts there is no write tool. | 0.20.0, with the storage contract |
| 1 | WordPress import | `morpheme import wordpress <file>` with `--check`, a report, drafts in one change set, old addresses in `previousUrls` (wordpress-import.md) | No `import` or `export` command: `bin/morpheme.mjs` maps no such script. Nothing reads WXR | 0.21.0 (needs 2). `--check` and the report can come first, once the storage contract exists |
| 2 | Change sets | An `UpdateAction` row; `save` names a `changeSet`; `publish` of the set is one transaction; discard restores revisions and archives; MCP `list_change_sets`, `publish_change_set`, `discard_change_set` (data-model.md#change-sets) | Nothing: no `UpdateAction`, no `changeSet`, one draft per document, and no database yet for revisions | 0.21.0, first slice after content is in the database |
| 3 | Automations with scoped, expiring tokens | A `SoftwareApplication` row with private `role`, `expires` (at most 1 year), `tokenHash`; bearer token on `/mcp`; never `accounts`, `apps`, `backups`, `settings`, `delete`; `saved_by` names it (content-types.md#automations) | `worker/mcp-oauth.js` and `mcp-store.js` give OAuth tokens for a signed-in person only. No `tokenHash`, no bearer-token path. | 0.21.0 |
| 4 | Translations | `inLanguage` array on the `WebSite`, a translation row with `translationOfWork`, `/da/` addresses, `hreflang`, per-language globals, outdated by `dateModified` (languages.md) | `site/schema.ts` writes `inLanguage: site.locale`, one string per site. `src/i18n` is the interface's texts only. No `translationOfWork` anywhere | 0.22.0 (model fields could be in 0.21.0 with the data model; routing, editor and MCP in 0.22.0) |
| 5 | Content checks through the MCP | `check_content` with `missingDescription`, `missingAlt`, `missingFocusKeyword`, `missingTranslation`, `outdatedTranslation`, and `brokenLink` from the link checker app (content-checks.md) | No `check_content`. `media.md` says the site check reports missing alt text; the link checker is a docs page only, not in `morpheme-apps` | 0.21.0 for the five core checks; `brokenLink` when the Link checker app is in the store (0.20.0 moves the built-in apps) |
| 6a | Preview and publish inside the chat | Change set card with a Publish button in assistants that show MCP apps (build-with-ai.md#review-before-it-goes-live) | No MCP apps and no write tools | 0.22.0 or later. The text-only preview addresses ship with 2 |
| 6b | Image to block | Assistant builds a page from a picture with `upload_media` and `save_content` (build-with-ai.md#build-from-a-picture) | Needs write tools and `upload_media` | Docs only. Works once 0 ships (0.20.0) |
| 6c | One strong example figure for marketing | Not a docs or code item | Needs a real site: pages built from how many blocks | Not a release item. Owner decision on which site |

Names chosen without a schema.org name (for the pull request note): `tokenHash` (private field), the tool names `list_change_sets`, `publish_change_set`, `discard_change_set`, `check_content`, and the check names. schema.org's own names are used for the rest (`UpdateAction`, `SoftwareApplication`, `translationOfWork`, `workTranslation`, `expires`).

Decisions the docs made that Lars hasn't seen (all marked "Morpheme's choice" or in Open questions on the pages): the first of `inLanguage` is the default and has no address prefix; a token expires within one year; an automation never holds five permissions; a document is in one open change set at a time; discard archives and restores, never deletes; `brokenLink` is the only check from an app.

## Search block in the app bar (2026-12-17, Lars asked: the same block on the site and in the editor)

- **Docs:** the header's `text` may hold Buttons and Search blocks (`docs/components/app-bar/data.md`); the block is a `SearchAction` row (`docs/components/search/data.md`). New: where it shows (search app bar = the bar, other app bars = search icon button, editor top bar = same block, command palette as its results), `docs/components/search/overview.md`.
- **Code today (feature/editor, 3aed5a91d):** `theme/ui/Search.tsx` (bar, view) and `TopAppBar kind="search"` exist and the editor uses them (`CommandPalette.tsx`, `ui.tsx` `SearchBarButton`), but there is no Search block (not in `src/standard`, `theme/blocks` or the block registry), the site header (`theme/components/Header.astro`) draws no search, and nothing on a site answers a search (no worker route, no index).
- **Header editing:** the header is `header.json` plus form screens (`src/HeaderSettings.tsx`); it holds one call-to-action button, not blocks. Adding blocks to the header is data-worklist slices 6 and 14. Until then the Search block can only be turned on by a header setting.
- **Results on a site:** docs say `list` with `query` on the storage contract (needs content in the database, slice 5). Today nothing to query.
- **Editor:** the editor-home thread moves the start screen's search into the app bar; it should use the same block.
- **Built 2026-12-17 (PR 1846 into feature/editor):** the header's search as a setting, not yet a block. `src/data/header.json` has `search: { enabled, label }` (`site/header.mjs`, form in `defaults/collections.ts`, live preview in `src/headerPreview.mjs`); `theme/components/HeaderSearch.tsx` draws `Search` with `opener="icon"` (search icon button, the small app bar's form) in `Header.astro`. Results: `pages/search.json.js` lists published, indexable pages and posts (name, description, url) and `theme/ui/search.script.ts` fetches it on first open and filters in the browser. Both go away when the header holds blocks (slices 6, 14) and search reads `list` with `query` through the storage contract (slice 5): the icon button, the view and the script stay.
- **Still open:** the search bar form in a search app bar on the site (`SearchAppBar`); a Search block row; the Enter key does not go to a results page (`target`); no match highlight (`#:~:text=`); the editor's search icon button is still `ui.tsx` `IconButton`, not the theme's `Search` opener.

## HTML block (2026-12-17, thread "Assess live examples", feature/live-examples)
- **Docs:** `docs/develop/blocks.md#an-html-block`: a `WebPageElement` with `componentType: Html`, `encodingFormat: text/html`, markup in `text`. The names `Html` and the use of `WebPageElement.text` for markup are my choice (schema.org has no HTML-block type); confirm.
- **Code today:** the editor's HTML block saves `<div data-block="html" data-props='{"code":…}'>` (field `code`, `lib/blocks.mjs`, `src/markdown.mjs`), and `theme/components/RichText.astro` renders `code` through `lib/html-fragment.mjs` (same sanitizer) in `div.mo-block-html.mo-is-not-prose`. Goes away with the data model in the database (field `text`).
- **Open:** the sanitizer drops `button`, so live examples of a real `<button>` can't render. Allowing `<button type="button">` is a security decision for Lars.

## Templates, layouts and dynamic blocks (2026-12-17, thread "Document templates, layouts and dynamic blocks", PR into feature/templates)
Lars decided the names (2026-12-17) and that apps and themes can ship templates. Docs: `develop/templates.md` (new), `blocks.md#dynamic-blocks`, `content-types.md#layouts`, `data-model.md` (page text, deviations), `apps.md#templates-from-an-app`, `themes.md#templates-from-a-theme`, `build-with-ai.md` (tools). Checked on main 62be9d977: none of `layoutFor`, `templateFor`, `isBasedOn`, `::template`, `place_template` exists in src, lib, worker, site, theme, defaults or starter. `::block` exists only in `lib/storage/`.

| # | Gap | Docs say |
| :--- | :--- | :--- |
| 1 | Rename page templates to layouts in data and code | `layoutFor` on a `WebPage` row, an item's `layout` reference, the `globals` permission covers layouts |
| 2 | Template rows | `CreativeWork` with `name` and Markdown `text`; own blocks; no `url`, no JSON-LD; draft, publish, history; no template inside a template; cannot be archived while copies exist |
| 3 | Copies | `::template{#id}` line (same directive parser as `::block`); a `WebPageElement` row with `isBasedOn`, owned and archived by the placing text; `hasPart` lists local parts: a local block (any block row) with `isBasedOn` naming the template block, or a local text (`WebPageElement` with `text`) with `isBasedOn` naming the block it sits above, or the template for the end text |
| 4 | Rendering | Template `text` split at `::block` lines: the text above a block, the block, then the end text; each part replaced by the copy's local part whose `isBasedOn` matches; a missing block shows nothing and the site check reports it; JSON-LD holds resolved blocks, no `isBasedOn` |
| 5 | Editing | Only here (override), everywhere (template draft, needs `globals`), unlink (resolved text into the page, new `@id`s for followed blocks, copy archived), reset (remove the local part from `hasPart` and archive it) |
| 6 | Publishing | Publishing a layout or template clears every page that uses it from the cache; storage needs a lookup from template to copies |
| 7 | MCP | `list_content` and `read_content` serve layouts and templates, `read_content` of a page shows copies and their overrides, `save_content` takes `copy`, new tools `place_template` and `unlink_template`, `archive_content` on a local block resets it |
| 8 | Translations | A copy on a translated page is based on the template's translation when there is one; the content checks report the rest as a missing translation |
| 9 | Dynamic setting | Lars (2026-12-17): Dynamic is a setting in any block's settings, not a block of its own (docs: `blocks.md#make-a-block-dynamic`). Renamed from "read entries" and "dynamic list". `source` is read when the page is rendered. Breadcrumbs have no Dynamic setting. A dynamic block in a template reads from the page that shows it. The editor needs a Dynamic switch in block settings. Lars (2026-12-17, via the coordinator): any block, not only entries blocks; the docs' open gap is which `source` values and fields a non-entries block takes |
| 10 | Apps and themes ship templates | `templates/<name>.json` with `name`, `text`, `blocks` (local ids); the site assigns ids on install; an app update never overwrites an installed template; same folder for Morpheme's own apps (no extra permission); `app.json` has no new field; the checks validate the file |
| 11 | Editor | `.claude/skills/editor` has the new Templates and Layouts sections: save as template, link badge, changed marker, Only here / Everywhere / Unlink, reset, usage count |

Choices of mine, not seen by Lars (all marked "Morpheme's choice" or in Open questions on the pages): template type `CreativeWork` and copy type `WebPageElement` (schema.org has no template type; the exact type lists templates); directive `::template{#id}` (Lars's note says `::block` lines; I kept `::block` for blocks and added a second directive so text readers can tell a copy); no template in a template; `globals` for making a template or editing everywhere; overrides are per part (text above a block, block, end text), keyed by the block's `@id`; `isBasedOn` on a block is a recorded deviation from schema.org. Docs say dynamic blocks are filled "when the page is rendered", not "at build", because decisions.md says every page is rendered on demand and cached. Request templates (apps and storage providers) keep the word, now always as "request template" or "URL template".
Archive rule (Lars 2026-12-18, replaces "an app in use can't be removed"; docs: `data-model.md#archive-and-delete`): removing anything archives it; links must be handled first and the archive dialog (editor) and `archive_content` (MCP, refuses and names them) list every link and use, each a link into the editor on that page with the item selected; uses (an app's blocks, template copies) get `archivedBy` (my field name, deviation row added, count 46) and pages skip marked uses on render, an archived app's code is left out of the next build; a layout's items keep `layout` and show the default; restore removes the marks; the site task that publishes scheduled pages also deletes archived things after `archiveKeptDays` (new WebSite setting, 30 default, 0 = never) and warns people with `delete` first; delete by hand confirms and lists every place and removes the marked blocks and copies. Needs: link and usage query per type (text links, entry `item`, `image`, menu items, blocks, copies, `layout`, another app's `requires`), the archive dialog, the Usage list on the app page, the scheduled deletion, the `archive`/`delete` storage rows. Mine, not Lars's: what counts as a link, `archivedBy`, `archiveKeptDays`, 0 for off, an app another app requires can't be archived, a manual or timed delete also removes the marked uses, and the warning's form. Open in the docs: how long before a deletion the editor warns.
- **Search as a registered block (Lars, 2026-12-17: "needs to become a block for the header"):** `theme/components/SearchBlock.tsx` is the one component (a folder in `theme/blocks/` must be a registered block) (forms `bar` and `icon`). It is not in the block registry yet (`defineBlock`, `src/blocks.ts`, demo blocks, tests) and the header cannot hold blocks, so `header.json` `search` is a bridge. When the header is a global with `text` and `::block{#id}` lines (slices 6, 14), the Search row replaces the setting, and the app bar variant picks the form.
- **Editor lists (Lars, 2026-12-17):** `SearchRow` in `src/ui.tsx` is used by about 15 screens (Pages, Posts, Media, Apps, Redirects, SEO, Consents, Keywords, Licenses, block pickers, stores). Filter and sort now sit in the search bar's trailing slot (MD3: one or two trailing icons); date, SEO and view toggles stay beside it. No compact icon form for in-page search yet, and the in-place bar has no clear icon beyond the browser's.

## Gaps found while reviewing old branches (17 Dec 2026)

Old branches deleted after this review. Work still worth doing is here, not in a branch.

- **Font fallback faces (speed):** `docs/develop/performance.md` (Fonts, "No jump") says the fallback font is adjusted with `size-adjust`, `ascent-override` and `descent-override`. Main has no code for it (`lib/criticalCss.mjs` only keeps the `@font-face` rules). Branch `font-fallback-0-19-9` (kept, 7 commits of 9 Dec 2026, based on 0.19.9 code) has a working version: a fallback face per web font, built from the font's metrics and the system font's kerning (fontkit, Arimo), then `font-size-adjust` from the font's x-height with two fallback tokens, and a `font-cls` check. It needs a rebase onto the current theme tokens, and fontkit and `@fontsource/arimo` were still to become peer dependencies (`scripts/peer-ranges.test.mjs` unfinished).
- **Menu nesting at any depth:** `docs/components/navigation-rail/data.md` and `overview.md` describe drill-down, fold-out and panel nesting through `hasPart`, at any depth. `site/header.mjs` still has one level (`children`). The old branches (`feature/0.19.8` tip e542b3d, `claude/menu-levels-1797018596` c11bbd0, `claude/eager-volta-10qpol` 72ff4c2) nested submenus at any depth, with a chevron, a back row and a close icon, on the old header data. Build it again on the new model with the `ExpandedNavigationRail` block above, not from those commits.
- **Editor inline parts rules (26 Nov 2026 owner decisions):** how a list row or a card is edited in place (one active item, border rules, item menu, no tinted background). Saved as `/mnt/project-files/branch-cleanup/saved/inline-parts-design-2026-11-26.md` before its branch was deleted. Read it when the editor's inline editing is built (`editor-plan.md`); it predates the data model and the window-size editing, so treat its rules as input, not as the spec.

### Search view, suggestions (2026-12-17)
- The site's search view lists nothing before a query. MD3 also allows suggestions before typing (recent searches, categories): not built; needs a place to keep recent searches (browser storage on the visitor's device, no server).

- Site navigation rail (2026-12-17, FAB thread): docs/components/navigation-rail/overview.md says a site shows a rail from medium up, but no site component renders `NavigationRail` (checked theme/components/*.astro and *.tsx: only the header menu and MobileMenu drawer; `mo-nav-rail` is used by the editor only). So the page FAB cannot sit at the top of a site rail yet: theme/ui/NavigationRail.tsx has a `fabSlot` prop and ui/fab.css styles `[data-fab-slot]`, but BookingFab stays `[data-fab]` at the bottom end. When the site rail is built, render `<NavigationRail fabSlot>` and move the Booking FAB into the slot from 52.5rem.

## Naming conventions (2026-12-18, docs/develop/naming.md)

Docs lead. The BEM migration is per component, button first, each PR with its component page. Full list with counts: `/mnt/project-files/naming/rename-list.md`.

- **Global modifier and state classes:** 104 `mo-is-*` names (1,665 uses, 182 files), 17 `mo-has-*` (123 uses, 66 files). Variants become `mo-<block>--<variant>`; states (`loading`, `loaded`, `failed`, `leaving`, `dragged`, `selected`, `disabled`, `empty`, `drawn`, `error`) become `aria-*` or `data-*`. `check-m3-names.mjs` has a `state` bucket for these names and doesn't fail on them: after the migration it must fail on any `mo-is-*`, `mo-has-*` and on a class that is not `mo-block`, `mo-block__element` or `mo-block--modifier`.
- **Variant families (decided 2026-12-18, coordinator from rule 14):** `mo-elevated-card`/`filled`/`outlined` (309 uses in code with the chips, text fields and tooltips) become `mo-card mo-card--outlined` etc.; chip `mo-chip--assist|filter|input|suggestion`, `mo-text-field--filled|outlined`, `mo-tooltip--plain|rich`, `mo-dialog--full-screen`. Tokens keep MD3's names. `scripts/m3-names.json` and `check-m3-names.mjs` `FAMILIES` map these families today and must change with them.
- **`mo-type-*` → `mo-typescale-*`** (decided 2026-12-18, Material Web's `md-typescale-*` with the `mo` prefix): 16 names, 203 uses, `theme/styles/type.css`. A utility class of its own, outside BEM.
- **Navigation drawer:** docs say there is none (the expanded navigation rail replaces it). Code: `SiteNavigationDrawer*`, `navigationDrawerControl.ts`, `mo-navigation-drawer*`, `--mo-comp-navigation-drawer-*`, `MainDrawer*`, `mo-editor-main-drawer-*`.
- **File names:** 242 of 566 `.ts` and `.tsx` files in `theme/ src/ starter/ demo/ lib/` are UpperCamelCase; Google's TypeScript guide wants lowercase with hyphens. Folder per block comes with the atomic split.
- **"Sidebar" in code (22 files, 115 hits) becomes supporting pane;** the stored names stay.
- **Text:** "Window size" in `src/i18n/en-US/preview.ts`; "saved block" in `src/standard/rows/rows.mjs:46`.
- **Open choices the docs don't settle:** `not-prose`/`in-text` as modifiers, whether the `sidebar` global and `sidebar: true` get new names (the word "sidebar" is gone from prose: Lars 2026-12-18, supporting pane for the page's aside, side sheet for editor panels, expanded navigation rail for the rail; `WPSideBar` is schema.org's).

## Layers: places that show a component without a block (2026-12-18, thread "Document tokens, components and blocks layers")

Docs: `docs/develop/layers.md` (PR 1878). Model: tokens → components → blocks → placement; a theme draws only the page frame (scaffold) directly. Checked on main 114a27b by grepping `@theme/ui/` imports outside `theme/ui/`, `theme/blocks/` and the editor (`src/`); read-only, no code changed. Not gaps: the editor (uses components directly by design), `pages/components.astro` (test page), the demo apps' `popups/View.tsx` (they import no component). Fixes belong to the header/footer rebuild (editor plan, phase D) and the per-component BEM work.

- **Header (`theme/components/Header.astro`):** draws `TopAppBar` and `Menu` itself from `nav`, `header.json` and site data. Docs: the header is a list of blocks (Buttons, Search, and a navigation block on `ExpandedNavigationRail`), with only the menu button and the site name the site's own.
- **Mobile menu drawer (`MobileMenu.tsx`):** `NavigationDrawer`, `IconButton`, `Divider`, `Buttons`. Docs: Morpheme has no drawer; the navigation block on the rail replaces it (also the naming list).
- **Header call to action (`HeaderCta.tsx`, `HeaderPhoneButton.tsx`, `PhoneButton.tsx`, `BookButton.tsx`):** each draws `Button` directly from `header.button` and `site.phone`. Docs: a Buttons block in the header (a phone is an icon button with a `tel:` address).
- **Footer frame (`Footer.astro`):** the colour-scheme choice is a `ButtonGroup` of three `Button`s and "Cookie settings" is a raw `mo-button` element, both placed by the footer. The rest of the footer is already blocks in `text` (PR 1852), so these two need a block or a setting.
- **Booking FAB (`BookingFab.astro`):** an extended FAB placed by `Base.astro`, shown from `site.bookingPath`, with its own scroll script. Docs: a floating action button is a block placed by someone (Lars, 2026-12-18: a FAB is placed by a FAB block that uses the FAB component; no such block exists yet, listed under What's missing in `layers.md`).
- **Action bar (`ActionBar.astro`):** `BottomSheet`, `List` and `toolbarClass` from the promotion kind `bookingbar`. Docs: there is no action bar; a promotion is `StandardBottomSheet` with buttons.
- **Cookie banner (`CookieConsent.astro`):** `Dialog`, `Checkbox` and buttons drawn by the layout. Docs name the cookie banner as an app's tool block; no block draws it (`theme/blocks/cookies` is the cookie list, a different thing).
- **Promotions (`Popup.astro`, `PopupView.tsx`, `PopupSheet.tsx`, `PopupButton.tsx`):** `Dialog`, `BottomSheet`, `IconButton` and `ImageFrame` placed from `popupsAt`, not by a block.
- **Share row (`ShareRow.astro`):** `IconButton`s placed by `PostLayout`. Candidate: a Buttons block in the post layout.
- **Blog filter (`BlogIndex.astro`):** `Chip` filter chips placed by the page. Docs: a block's `filterBy`, `keywords` or `category` turns on its filter chips.
- **Not-found suggestion (`NotFound.astro`):** a `Card` placed by the template.
- **Related posts (`RelatedPosts.astro`, `BlogPosts.astro`):** `PostCard` and `PostList` placed directly, while `theme/blocks/posts/View.tsx` already is the block. They should be the same entries block with a `source`.
- **Frame places them by hand (`theme/layouts/Base.astro`):** `BookingFab`, `CookieConsent`, `Popup` and `ActionBar` are listed in the layout's source. They should come from placement (layout, template or app), like any block.
- **No check:** nothing stops a layout or theme component from importing `@theme/ui/*`. Add a check (next to `check:imports`) that only `theme/blocks/`, `theme/ui/`, the editor and test pages import it, after the fixes above.

### Layers: the editor (backend) (2026-12-18, Lars decided: one model for frontend and backend)

Lars's decisions (project chat, 2026-12-18): the editor uses blocks too, not components picked by hand; every screen, site page or editor screen, is a layout plus blocks; backend layouts are MD3's canonical layouts (list-detail, supporting pane, feed) plus a settings layout; one block may use several components; drag and drop, selecting and similar interaction are components that sites can use too; apps add backend things the same way. Docs: `docs/develop/layers.md#screens-in-the-editor` (PR 1878). Checked on main 114a27b, read-only.

- **Screens are hand-built (`src/Library.tsx` 1691 lines, `Media.tsx` 925, `Redirects.tsx` 487, `Colors.tsx` 473, `Keywords.tsx`, `Consents.tsx`, `App.tsx` 843):** each composes components itself. None uses the canonical layout classes (`mo-scaffold`, `mo-pane`; grep of `src/*.tsx` finds none). Needs: list-detail, supporting-pane and feed layouts for the editor, then each screen as layout + blocks. Split PRs (thread "Split ui.tsx into atomic components") come first and stay pure moves.
- **No settings layout:** settings screens (`SettingsSections.tsx`, `BrandForm.tsx`, `CompanyForm.tsx`, `HeaderSettings.tsx`, `FooterSettings.tsx`, `DataForm.tsx` 410 lines, `EntryForm.tsx` 1322 lines) each lay out their own fields. The settings layout and its field types are not designed (What's missing in `layers.md`).
- **Apps' settings pages:** `defineSettings` (`src/apps.ts`) exists, and `AppSettingsTab.tsx` / `AppFormPage.tsx` render it, but an app may also bring its own `page` or `screens` (`AppDefinition`). Target: an app declares a field schema and Morpheme renders the page; `page` and `screens` become the exception. Check which preinstalled apps use `page`.
- **Editor-only block views (`src/Inline*.tsx`, 15 files, `InlineCarousel.tsx` 447 lines, `InlineList.tsx` 349, `InlineCards.tsx` 259, `inlineViews.tsx`):** the editor draws each block with its own inline view next to the site's block view in `theme/blocks/`. Two ways of drawing one block; the model wants one block that both use (with in-place editing as a mode).
- **Interaction parts are editor code (`SelectionBar.tsx`, `SelectionParts.tsx` 177 lines, `MoveButtons.tsx`, and drag handling in `Media.tsx`, `MarkdownEditor.tsx`, `CropView.tsx` and `ui.tsx`):** they are not components in `theme/ui/`, so a block on a site can't use them. Needs: selection, move and drag-and-drop as components with docs pages, then the editor uses them from there.
- **Content types from apps in the editor:** docs say the editor shows an app's list, item layout and form with no screen code. `lists` (`AppList`, `src/apps.ts`) and `AppList.tsx` do part of it; each app still adds `screens` or `tabs`. Check against the Blog app.
- **No import check for the editor either:** after the above, the check named under the site gaps should also stop a screen from importing components directly; screens import blocks and layouts only.
- **Editor tools (Lars, 2026-12-18):** the page canvas and the selection bar are components and blocks like everything else, with a per-component/block setting that exposes them to sites or not; no editor-only code path. Today they live in `src/` (`SelectionBar.tsx`, page editor parts) outside `theme/ui` and `theme/blocks`. The setting does not exist and is not named in the docs (What's missing in `layers.md`). Reason: no separate place to invent components; reuse first.
- **Costs and guards (Lars, 2026-12-18, `layers.md#costs-and-guards`):** (1) *a block is a pattern for a person* (Lars): never a technical split; keep code small at component level; no option-heavy mega-blocks; today's large files (`Library.tsx`, `EntryForm.tsx`, `Media.tsx`) are the atomic split work, no new check. (2) *code splitting and speed guard (Lars agreed):* each block its own lazily loaded chunk, and a build check that fails when a screen's first load grows past a budget (no budget set). each screen loads only its own blocks; `src/App.tsx` imports its screens statically (`import Media`, `import Redirects`, no `lazy()`; checked), so the editor loads every screen at once; also. (3) *superseded by the next line.* Log (2) and (3) in the implementation plan.
- **All editor screens move, one-off parts too (Lars, 2026-12-18):** none is left behind. The canvas, cropping (`CropView.tsx`) and the colour picker (`Colors.tsx`) become blocks; a backend-only block needs only a name and a data description, and gets settings and placement controls only when people place it. Blocks inside cards: not now.
- **Backend lock, two independent locks (Lars agreed 2026-12-18, replaces the "exposed to sites" setting):** (1) folder: backend-only components and blocks live in their own folder and site code may never import from it, sites build from their own bundle; (2) marker: each backend part says "backend" in its own definition. One build check, symmetric (Lars: marker and folder must always match), fails on: site code importing from the backend folder; a backend-marked part outside the backend folder (so also in site code); a part without the marker inside the backend folder. Neither the folder nor the marker exists. Today the editor (`src/`) and site (`theme/`) are already separate trees, but `src/` imports `@theme/ui` and the `Inline*.tsx` views import site blocks, and nothing checks the other direction (`check:imports` not read for this).
- **Behaviors (Lars, 2026-12-18):** select, drag/reorder, edit in place, ripple and focus ring become behaviors: each its own folder and docs page, no look of its own, attached by components, switched on per block by a setting, styled from MD3 states (precedent: Material Web `md-ripple`, `md-focus-ring`). Today they are spread through components and the editor: selection in `SelectionBar.tsx`/`SelectionParts.tsx`, move in `MoveButtons.tsx`, drag handling in `Media.tsx`, `MarkdownEditor.tsx`, `CropView.tsx`, `ui.tsx`, in-place editing in `Inline*.tsx`. Names to confirm after the MD3 check in thread "Design the page editor screen"; no behavior pages exist.

### Card detail view and text lines (2026-12-18, Lars agreed in project chat)

Docs: `docs/components/card/` (overview, data, code, accessibility), `docs/components/list/`, `docs/develop/data-model.md` (`text`, `supportingTextLines`). Checked on main a3a6999, read-only.

- **Card has no detail view:** an entry's `text` isn't read by any card. Needs: an entry with `text` and no `url` gets a page of its own whose address is its `url` (coordinator, 2026-12-18: one address for dialog and no-JS link); a card with `text` links to its `url` with `aria-haspopup="dialog"`; a script (the card's behavior) loads that page's main content and fills one empty `dialog` per block (full-screen on compact, basic from medium up). No container transform (MD3 reserves it for hero moments). `moreText` opens it too.
- **No `supportingTextLines`:** neither the card nor the list reads it. Card: clamp supporting text with `--mo-comp-card-supporting-text-lines`, default 2, headline not counted (no clamp today). List: `theme/styles/ui/list.css` lines ~191-201 clamp to 2 lines (1 with an overline) only in `.mo-list__item-three-line`; needs `--mo-comp-list-item-supporting-text-lines` (name chosen by me), default 2, `breakpoints` able to change it.
- **Item `text` isn't in the data types:** the editor and block data validation need `supportingTextLines` (number 1-3) and the item's `text` for card entries.
- **Expand behavior:** opening an entry in a detail view is named as a behavior in `layers.md`, but no behavior exists in code yet (same gap as the other behaviors above).
- **Class names:** the card pages use today's `mo-outlined-card__headline` / `__supporting`. The coordinator relayed `mo-card__headline` + `mo-typescale-title-medium` and `mo-card__supporting-text` + `mo-typescale-body-medium` from what Lars approved; that is the BEM migration (after the splits), not done in this PR.
- **Editor:** editing in place on a card (headline, subhead, supporting text, button labels; `text` in the detail view) is in the editor skill only; today cards are edited in `InlineCards.tsx` forms (not checked line by line).

### Long press behavior (2026-12-18, thread "Move long-press into behaviours", PR 1901)

Docs: `docs/develop/behaviors/long-press.md`. Code moved to `theme/behaviors/long-press/` (pure move, G1). Checked on feature/editor e81b086, read-only.

- **No block setting:** the page says a block switches the long press on. Today a component passes the action itself (`List.tsx` when `selectable && onSelectedChange`, `Media.tsx`); no block setting exists.
- **Only the list row and the editor's media tile attach it:** the page's "Read more" names the list as the attaching component; the card and other selectable parts don't attach it.
- **No keyboard or checkbox path guaranteed by the behavior:** the page says a part must offer another way to select. The behavior doesn't enforce it, each part has to; not checked part by part.
- **Class and state names:** the page's example uses `aria-selected`; whether `List.tsx` sets it is not checked.

### Ripple behavior (2026-12-18, PR 1903)

Docs: `docs/develop/behaviors/ripple.md`. Checked on feature/editor e81b086, read-only.

- **Nothing on a site starts the ripple:** `ripples()` (`theme/behaviors/ripple/ripple.script.ts`) is called only by the editor (`src/App.tsx`, through `startRipples` in `src/ui.tsx`). `theme/styles/ui/ripple.css` says it draws "on every page and in the editor". A site needs its own start, once per page.
- **Token spelling:** `--mo-comp-ripple-colour` is spelled `colour` in `ripple.css`, where Material 3 spells it `color`. Rename in the BEM/token pass (naming PR 1868).
- **Components don't attach the ripple:** the script matches a fixed `PARTS` selector list of today's class names, so a component of an app or a block cannot attach it. Layers says a component attaches a behavior. It needs a way to opt in (a data attribute or a token) and the list should move into the components.
- **`mo-is-*` classes in the list:** `PARTS` still uses `.mo-chip > .mo-is-action`; changes with the BEM migration.

## Behaviors: focus ring (PR 1902)

- **Only search attaches it:** `trackInputModality` (`theme/behaviors/focus-ring/inputModality.ts`) is called by `Search.tsx` and `search.script.ts` only. Other components draw their ring from `:focus-visible` alone (`theme/styles/base.css`), so a text field elsewhere shows its ring after a click too. The docs say a text field needs the behavior.
- **No check:** nothing fails when a text field draws a ring without `data-mo-input`. `theme/styles/search-focus.test.mjs` checks search only.
- **Link to `layers.md#behaviors`:** the page `docs/develop/behaviors/focus-ring.md` lacks it because `feature/editor` doesn't have `layers.md` yet. Add it when main is merged in.
- **Containers and the ripple (not checked):** the page says an app bar, badge, dialog, menu, sheet and tab bar draw no ripple of their own, only their buttons, items and tabs do. `PARTS` in `ripple.script.ts` lists only pressable parts, so this likely holds, but I did not check each component's markup.

## Page at a chosen size (spike C0b, 2026-12-18; details in migration/spike-c0b.md)

- **Width rules read the window:** 74 `@media` rules with a width condition in the built theme CSS (81 lines in 43 files of `theme/styles/`) must become `@container page (...)` for the page to show at a chosen size inside the editor. A script converts 73; one mixes width and reduced motion.
- **16 of them style the document** (6 `:root` token rules, 10 `body:has(...)`/`html:has(...)`) and must move to an element inside the container (`body` on the site, `.mo-body` in a frame).
- **`html` and each frame need `container: page / inline-size`**; the site gets it too (one theme serves both). Named, because 20 components have their own container.
- **`100vw` in page content:** `.mo-text-section.mo-is-full` (width, min-width, `--mo-sys-section-inset` in `tokens/blocks/sys.css`) and the carousel inset (2 rules). Needs a `--mo-page-width: 100cqw` property.
- **Not covered:** top-layer overlays ignore the frame; 5 theme scripts call `matchMedia(atLeast('medium'))`; `sizes` and `<source media>` pick by window; scoped Light/Dark (P6) needs the same re-scoping.

- **Controlled expandable row glide (found 2026-12-18, PR 1908; done in the G3 fold PR):** the closed body of a row kept open by code is closed by `block-size` and `content-visibility` in `list.css` (no `hidden`), so it glides like the `details` row, none with reduced motion; Firefox and Safari jump (no `interpolate-size`). `FoldItem`, `FoldList` and the click hack in `FoldSection` are gone.

- **Group heading (found 2026-12-18, step G2):** no new component (Lars). `GroupTitle` and `SheetGroupTitle` in `ui.tsx` become a plain heading element with the MD3 label type class `mo-type-label-large` and the `on-surface-variant` colour role, when the wrappers go in G3. MD3 Typography, Applying type: label styles are "smaller, utilitarian styles, used for things like the text inside components"; label large (14/20, weight 500) equals title small's metrics, so the look is unchanged. Their `mo-editor-group-title` rule (editor-ui.css and the `mo-editor-rhythm-*` exclusions) goes with them. `FormHeading` follows the same rule: a plain heading element with `mo-type-title-large` (as today) and a colour role, no wrapper component; its `mo-editor-form-heading` rules go with it. M3's "section label" exists only inside the navigation drawer and menus (`md.comp.navigation-drawer.headline.*`), so a standalone one is not an M3 part. PR 1906 (a component) was closed unmerged.

## Type scale: text styles off the scale (found 2026-12-18, check:type-scale)

`scripts/check-type-scale.mjs` fails on any `font-size`, `line-height`, `font-weight`, `letter-spacing` or `font` that is not a role of MD3's 15-role type scale (a keyword, or `var()` of an M3 `--mo-sys-typescale-<role>-*` or an M3 component type token). Checked on main (fetched 2026-12-18) over the tracked sources of `theme`, `src`, `pages`, `defaults`, `starter`, `demo`, `site`, `lib`.

- **272 existing text styles in 58 files are off the scale.** They are listed in `scripts/type-scale.known.json` (a baseline, so CI is green; not exceptions). The check fails on any new one. Each fix removes its entry; stale entries don't fail.
- **What they are:** literal weights (`500`, `600`, `700`, `400`, `bolder`), literal sizes and line heights (`0.875em`, `1.125rem`, `1`, `1.5`), `calc()` on a role's size (date picker headline), a role token with a literal fallback (`var(--mo-sys-typescale-body-medium-size, 0.875rem)`), and component type tokens that are not M3's (`--mo-comp-list-item-headline-size`, `--mo-comp-theme-title-size`, `--mo-comp-button-weight`, …). Largest files: `src/editor.css`, `theme/styles/prose.css`, `theme/styles/ui/buttons.css`, `fab.css`, `card.css`, `src/editor-ui.css`, `pickers.css`.
- **Not read:** a font size, weight or line height set from a JS variable (`fontWeight: weight` in `LeadingToken`, `src/ui.tsx`) and `src/i18n/` text. Tailwind classes are gone, so none are read.
- **Component names:** 746 existing class names (`mo-editor-*`, `mo-block*`, `mo-is-*`, `mo-has-*`) are frozen in `scripts/names.known.json`; any other name needs `scripts/allowed.mjs`. They need listing as components or removal in the BEM migration. `check:known-shrink` fails a PR that adds an entry to this list or to `scripts/type-scale.known.json`.
- **Custom tokens:** the list moved from `scripts/m3-names.ours.mjs` into `scripts/allowed.mjs`. The 254 tokens that the `--mo-comp-*` prefix entries (`--mo-comp-editor-*`, `--mo-comp-block-*`, `--mo-comp-button-*`, …) let through are frozen in `scripts/names.known.json`; the prefix entries are gone. Prefix entries for `--mo-sys-*` and `--mo-ref-*` groups (`--mo-sys-density*`, `--mo-ref-space-*`, …) remain. A text token under any of them still fails `check:type-scale`.

- **TabRow still sets `aria-controls` (found 2026-12-18, PR 1904, step G2):** `TabRow` in `src/ui.tsx` and the theme's `Tab` give each view tab `aria-controls={`${id}-panel`}`, and the theme's `TabPanel` (now in `theme/ui/Tabs.tsx`) builds its `id` and `aria-labelledby` from the same `${id}-tab-${value}` convention. The Tabs Code tab says not to add `aria-controls`, and to use `focusgroup="tablist nomemory"` with `hidden="until-found"` panels. Fix in the tabs/BEM pass, together with the line "Tabs (view tabs)" above: drop `aria-controls`, and decide whether `TabPanel` keeps one panel with swapped content or renders every panel hidden.

## Behaviors: sortable (step G1, thread "Build the sortable behaviour")

- **Page editor moves over later:** `theme/behaviors/sortable/useSortable.ts` (25 Dec) is the shared pick up and move: long press or handle, others make room, levels, edge scroll, Escape, announce. The page editor keeps its own drag in `src/MarkdownEditor.tsx` (the block handle and drop line, with `blockDrag.mjs`). Move it over to the shared behavior, then remove `dragSteps`/`limitSteps` if nothing else reads them.
- **Locked rows:** `useSortable` can't yet stop a drag at a part that may not be passed (`docs/develop/behaviors/sortable.md`, "Parents and sub-items"). The page editor needs it before it moves over.
- **Other lists:** `LinkList`, `ListInput` and `MenuList` (`src/editor/blocks/fields/`) still reorder with move buttons only, and `src/editor/screens/home/DashboardEdit.tsx` has its own drag.
- **Lift in the page editor (internal spec, not on the page):** Lars's deviation of 2026-12-18 applies to the page editor only: a tap selects and a long press lifts. In `src/MarkdownEditor.tsx` a long press on the handle selects (`select.long()`), and moving past the cancel distance lifts for any pointer. Lists keep MD3 (long press selects), and the public sortable page says the handle lifts, so it matches lists. The page editor change belongs to the selectable and page editor threads.
- **Dragged elevation:** the page editor block lifts to elevation level 3 (`src/editor.css`, `.mo-site-block-dragging > .mo-site-block-card`); MD3's dragged state and the list's `mo-list__item-dragged` use level 4.
- **Drag classes off the names:** `mo-site-block-dragging`, `mo-site-part-drop-above` and `mo-site-part-drop-below` are not BEM; they follow in the BEM pass (dragged state as `data-` or `aria-` attribute).
- **Lists reorder with buttons only:** `fields.tsx` item lists and `LinkList.tsx` use `MoveButtons` and `movedList`; none drags. `MoveButtons` stays in `src` until the components step.
- **Not read:** whether the Media tiles or the Library reorder anywhere; I searched for `blockDrag` and `moveItem` only.

## Behaviors: selectable (step G1, thread "Build the selectable behaviour")

`src/blockSelection.ts`, `blockSelectionRules.mjs`, `selectionRules.mjs` and `useSelection.ts` (with their tests) moved to `theme/behaviors/selectable/`, a pure move; docs: `docs/develop/behaviors/selectable.md`. The code still differs from the page and from the approved design in these places:

- **Tap selects on touch (Lars, 2026-12-18; first tap block, second tap item):** `MarkdownEditor.tsx` selects a block on a long press (`canPress`, about lines 583 and 875) and a tap only once something is selected (`select?.tap()`, line 891). It has no item level: `blockSelection` holds block places only. The tap rule is the editor's, so it is in the internal spec, not on the public page.
- **Two selection models:** `useSelection` keeps string keys in React state per list; `blockSelection` is a module-level store of places. The page lists "One name for a part's key" as missing. Unify when the page editor (G6) needs item selection.
- **Page rules moved to the editor folder (PR 1913, coordinator's ask):** `hideChoice`, `removeChoice` and `groupMove` now sit in `src/editor/page-editor/blockActionRules.mjs` (with their test), which `check-imports` already keeps out of site code. The backend marker the layers rule wants has no name or check yet, so none is set; add it with the build check. The file map still lists `blockSelectionRules.mjs` whole under `selectable`: correct its row.
- **`blockSelection` is a singleton:** two page editors at once (the page and the header) would share one selection. Decide in G6 whether each area gets its own store.
- **Attached by the list only:** Media tiles copy `data-selection` and `data-selection-key` by hand (`Media.tsx`, about line 197), and the card has no selecting at all. The page lists "which components besides the list attach it".
- **No block setting:** nothing lets a block turn selecting on or off (layers: "switched on per block").
- **Class and role names:** the list uses `mo-list__item-selected`, `-selectable`, `-selecting`, `mo-list__item-select-box-*` (not BEM; they follow in the BEM pass; a selected state should be `aria-selected` or `data-selected`). A selecting item sets `role="checkbox"` and `aria-checked`, which replaces the item's own role; check against the list's accessibility tab.
- **Material 3 deviation not recorded on feature/editor:** `.claude/skills/material-3/deviations.md` has no entry for "tap selects on touch" there (the note says it is on PR 1859's branch).
- **Selection is global to `window`:** `useSelection` listens for `keydown` and `click` on `window`, per list. Two lists on one screen both react to Ctrl+A and Escape; only `root` or a modal dialog limits it.

- G3 loaders (2026-12-18): `ScoreRing` is now `src/editor/components/ScoreRing.tsx`, but its CSS (`mo-editor-score-*`) is still in `src/editor-ui.css`; it moves to a per-component sheet with the editor CSS split. `statusTones` and `toneOf` are exported from it because `CheckList` in `src/ui.tsx` uses them; they follow `CheckList` when `ui.tsx` is deleted (G4b).
- G3 loaders (2026-12-18): the theme's `SkeletonLoader` still builds `mo-is-text`/`mo-is-loading` classes and `skeletonRegionClass`; they become modifiers in the BEM migration (the `mo-skeleton*` class family is approved in `scripts/allowed.mjs`, 1 Dec 2026).

- G3 chips (2026-12-18): `InputChip`, `FilterChip` and `ChipSet` are gone from `src/ui.tsx`; call sites use `Chip` (`@theme/ui/Chip`, `kind="input"|"filter"`, `label=`) and `ChipSet` (`layout="scroll"` replaces `scroll`). Left as they were, outside this change: the chips in `mo-editor-chip-row`, `mo-editor-sheet-chips` and `mo-editor-media-providers` sit in plain divs with one-off CSS, not in a `ChipSet` (a `ChipSet` adds `role="group"` and a label, so each needs a label text first); `ChipField` in `src/ui.tsx` still has its own typing logic (see ChipField above); `src/themeUi.ts` still exports `SiteChip` and `SiteChipSet` for `ComponentGallery.tsx` and goes with the last wrapper.

## G3 choice parts (2026-12-18, thread "Replace editor choice parts")

`ChoiceField`, `ChoiceCards` and `ChoiceTile` are deleted from `src/ui.tsx`. Call sites: `Select` and `PhoneField` use the theme `TextFieldButton`, `Select` on a wide screen uses the theme `TextFieldMenu`, `PagePicker` uses `TextFieldButton`, the layout choice (`cards: true`) uses `SingleSelectList`, and the icon picker and the colour swatches use the theme `IconButton` (outlined, square, toggle). Left as they were, or lost:

- **`MenuRow` keeps its own small menu:** `TextFieldMenu` has no label-less, small form (`mo-is-small` is the `TextFieldButton`'s), so `MenuRow` (Advanced settings, 2 screens) holds the button-and-menu that `ChoiceMenu` had. Coordinator's decision (2026-12-18): a follow-up PR makes `MenuRow` use the theme `Menu` anchored to the row (it takes `anchor`, PR 1927), not a small text field menu.
- **`TextFieldMenu` drops what `ChoiceMenu` had on a wide screen:** the `empty` placeholder (the loading text of `ToolSelect` shows as the field's label instead) and `lang` on a choice (a language name in its own language). `TextFieldMenuOption` has no `lang` (correct HTML on an `option`): a small theme PR adds `lang` and a way to show the placeholder.
- **Layout choice is a list, not cards:** the four layouts (`cards: true`: page template, theme layout) are rows with a radio button, the name and the icon at the end. `SingleSelectItem` has no leading icon slot; the icon goes in `trailing`. The list thread adds MD3's leading slot to `SingleSelectItem` later. Also: `names.known.json` still lists the deleted `mo-editor-choice-*` and `mo-editor-icon-grid` names; it is a locked file, so removing them needs the owner's approval.
- **Role colours of the icon picker:** the `ChoiceTile` variables moved to `.mo-editor-icon-picker-grid[data-icon-color]` in `src/editor-ui.css`, the colour picker's own rule; they follow the icon picker to `src/editor/components`.
- **Parts catalog:** the "Choices" group (only `ChoiceTile`) is gone; the icon button toggle is the theme's and is shown on its docs page.
- **G3 chrome, FabMenu and ImageCarousel (2026-12-18):** `FabMenu` is the theme `FabMenu`; its rail-slot placement and busy state are `src/editor/shell/ScreenFab.tsx` with the slot store `fabSlot.ts`. `ui.tsx`'s `MainRail`/`MainDrawer` still write the slot (`fabSlotRef`), so `ui.tsx` imports from `src/editor/shell`; the order is right once they move into `shell/`. `ImageCarousel` became `src/editor/components/ScreenshotCarousel.tsx` (the three screens share one bottom sheet; the theme `Lightbox` is not used, that is a visible change). `fabSlot.ts` could use `createFlag` (`src/openFlag.mjs`) once it is typed. The `backend` marker on `src/editor/` parts has no build check yet.
- **G3 chrome, TopAppBar:** not replaced. The editor wrapper adds `data-stuck` from `scrollY`, `useScrollClearance` and the safe-area class `mo-editor-app-bar-inset`; the theme AppBar's on-scroll state is its own thread.

## G3 buttons (2026-12-18, thread "Replace editor button wrappers")

`Button`, `LinkButton`, `ConnectedButtons`, `SearchBarButton`, `UnfoldButton` and `Toolbar` are deleted from `src/ui.tsx`; call sites use `@theme/ui/Button` (`href` for a link, `icon` a name string or an element), `@theme/ui/ButtonGroup` (`kind="connected"`, `selection="required"`), `@theme/ui/Search` `SearchBarButton` and `@theme/ui/Toolbar` (`kind="docked"`).

- **Still in `src/ui.tsx`: `IconButton`, `IconLink`, `ToolbarButton` and `useTooltip`.** They add the editor's own tooltip: a top-layer popover (`mo-editor-tooltip`, `anchor-name --editor-tooltip`), 500 ms delay, only on keyboard focus-visible, never on touch, with the shortcut in the text. The theme `Tooltip` is a wrapper span with an absolutely placed tip, no delay in the editor (no `mo-js` on the root), and can be clipped. Coordinator decision: the theme Tooltip gets the delay and top-layer placement in its own thread, then the call sites (50 `IconButton`, 5 `IconLink`, 9 `ToolbarButton`) move onto it and `useTooltip` and `.mo-editor-tooltip` go, in a follow-up PR. `scripts/screens/text-bar.mjs` (line ~379) checks `.mo-editor-tooltip:popover-open` and changes with it.
- **`ToolbarButton`'s `toolbarTextSize` and `toolbarMenuSize` inline styles and the `mo-toolbar__*-button` classes** stay with it until that follow-up.
- **Icons as names:** `Button` call sites now pass the Material name (`icon="delete"`) instead of `materialIcon('delete')`; the other icon components (`CustomizeIcon`, `DotsThreeVertical`) pass `<Icon />`. The names only render if the icon pack has them, as before.
- **Theme-picker, density, store section, preview size, link kind, contrast and version switch** are now a `ButtonGroup` with one `Button` each; their `onChange` casts the value to the union (`as Theme`), because the theme `ButtonGroup` types values as `string`. A generic typed group in the theme would remove the casts.
- **`NavigationRestParts.tsx` demo of the search bar button** no longer carries the palette's `data-search-bar-button` and `data-keeps-block`; it only shows the look.
- **`src/themeUi.ts`** still has `SiteButton`, `SiteButtonGroup`, `SiteToolbar` and the rest; it goes with the last wrapper family.

## G3 list and menu (2026-12-18, thread "Replace editor list and menu wrappers")

`ListItem`, `LeadingIcon`, `LeadingImage`, `SectionList`, `TabRow`, `GroupTitle`, `SheetGroupTitle` and `FormHeading` are deleted from `src/ui.tsx` (menu wrappers: see the end of this section). Call sites use `@theme/ui/List` (`leadingIcon`, `leadingIconSelected`, `leadingImage`, `leadingMedia`, `trailingIcon`, `trailingSupporting`), `@theme/ui/Tabs` (`Tabs`, `Tab`) and plain headings.

- **TabRow `aria-controls` gap (line "TabRow still sets `aria-controls`" above): half fixed.** The tabs no longer set `aria-controls`. Still open: `focusgroup="tablist nomemory"` instead of the arrow-key handler, and panels with `hidden="until-found"` instead of one swapped `TabPanel`. The arrow keys now live in `tabKeys` in `src/transitions.ts` (beside `moveTab`), used by `Screen.tsx` and `SearchPreview.tsx`; it goes when `focusgroup` is used.
- **The section list is written out three times** (`EntryForm.tsx`, `SettingsSections.tsx`, `Parts.tsx`): a `nav` with a `SheetList` of theme `ListItem`s and a `Badge`. `EntryForm` goes with the old page editor (G6). Make the other two one block (G4, with `SectionPane`).
- **Icons in data are still components.** `app.icon`, `block.icon`, `definition.icon`, `kind.icon`, `l.icon`, `p.icon` and the like are `IconComponent`s, so call sites write `leadingIcon={<x.icon />}`. Local tables (`AppPlaces`, `Licenses`, `LinkList`, `AppInfoTab`, the Library) now hold names or elements (`IconRef`). Change the registries to `IconRef` when the theme's icon API is settled.
- **Heading classes stay.** `mo-editor-group-title`, `mo-editor-sheet-group-title`, `mo-editor-form-heading` and `mo-editor-form-heading-first` now sit on the plain heading beside `mo-type-label-large` / `mo-type-title-large`. They carry spacing and the colour role. `.mo-editor-sheet-group-title` in `editor-ui.css` still sets the font itself (same values as label large): remove those four lines in the BEM pass. `.mo-editor-form-heading` keeps `font-weight: 600` (off the type scale, already in `type-scale.known.json`).
- **Two sign-out rows changed look.** The log-out row (Library, component gallery) passed `leading={<MaterialIcon size={20}>}`; it is now `leadingIcon="logout"` (24 px, the list item's leading icon style).
- **Icon-less app rows:** store apps without an icon had an empty `LeadingIcon` that rendered nothing; they still render no leading slot (`storeIcon` returns `undefined`).
- **Rows that guard against `false`:** the old `ListItem` turned `false` or `''` in `leading`, `trailing`, `supporting`, `actions` and `count` into `undefined`; the theme does that for `supporting`, `actions` and `trailingSupporting` only. Call sites that could pass `false` now pass `undefined` (`Option`'s check mark, the colour page image). A new call site that writes `cond && <X />` in `leading` or `trailing` draws an empty slot. Make the theme treat `false` as empty if this comes up again.
- **`LeadingToken`** stays in `src/ui.tsx` (passed as `leadingMedia`); it goes to `src/editor/components/` with the rest.
- **`Option`** lost its `icon` prop (no call site used it).

## G3 fields (2026-12-18, thread "Replace editor field wrappers")

- **Theme field props are `Record<string, unknown>`.** `TextField`, `Checkbox` and `Switch` in `theme/ui` type everything beyond their named props as `unknown`, so under the site type check (`check:site-types`) every `onChange` at a call site needs an explicit `ChangeEvent<HTMLInputElement>`. 38 handlers got one. Type the rest props from the native element (`InputHTMLAttributes`, `TextareaHTMLAttributes`) in the theme, then drop the annotations.
- **`icons="both"` at every switch.** The old `Switch` and `SwitchRow` always drew both icons; the theme switch draws none unless asked, so all 11 call sites say `icons="both"`. If the editor should always have them, that is a decision for the Switch page (MD3 has the icon variants as options), not a default in the theme.
- **Picker texts.** `fields.tsx` (date) and `DateTimeField` in `ui.tsx` (date and time) share `editorDatePickerTexts` and pass `texts={editorDatePickerTexts}` (exported from `ui.tsx`). The theme's own default (`datePickerTexts()`) is built from site text and says `dd/mm/yyyy` where the editor's `t.common.datePicker.format` says `mm/dd/yyyy` (checked in `theme/ui/pickerTexts.ts` and `src/i18n/en-US/common.ts`), so the editor cannot drop `texts` yet. `DateTimeField` moves to the Fields block (G4) and takes the time picker's 12/24-hour choice with it.
- **`InField` stays.** `Select`, `ChoiceField`, `PhoneField`, `Label` and others still take `{ label, hint, problem, limit }`. `fields.tsx` maps it to the theme's names (`supporting`, `error`, `invalid`, `invalidText`) in one object, `textProps`, for its three text fields. `fieldProblem.test.mjs` counts that spread.
- **`Parts` page names are stale.** The editor parts page (`Parts.tsx`) still names `InField`, `FieldGroup` and others in its `Part name=` labels, and `TextField` there is now the theme's. It goes with the parts page (G5b).
- **Arrow keys on the view tabs lose focus (found 2026-12-18, same on `feature/editor` before this PR):** after ArrowRight on a `Screen` tab or the search preview tab the focus is on the screen's `h1`, so Home, End and the next arrow press do nothing. `tabKeys` focuses the next tab, then the screen takes the focus back. Fix with `focusgroup` (see the TabRow line above).
- **Filter lists show the chosen value now:** `ChoiceListItem`-style rows in `ui.tsx` pass `trailingSupporting={chosen label}`; the old `ListItem` wrapper overwrote it with `count` (undefined), so the value never showed. The blog list's filter sheet shows "All" and "All tags" now.

## G3 menu: ui.tsx `Menu` replaced by the theme `Menu` (2026-12-18)
- **Bottom sheet on compact is gone.** The old editor `Menu` showed a bottom sheet below `medium` for the three menus without `popup` (OwnList, DashboardEdit, AddFieldMenu). They now open as a menu beside their button at every size. M3 Menus, Guidelines, Adaptive design: "Consider adapting menus into bottom sheets on small screens". If wanted, it is a theme `Menu` option for every user, not an editor copy.
- **`attached` and `keyboard` gone.** Only ui.tsx `ChoiceMenu` (the Select dropdown, to be deleted by the choice-parts thread) passed them: its menu opens at the theme's menu width, not the field's. The theme Menu opens from the keyboard when its opener has `:focus-visible`.
- **More menu sub-lists.** "Change type" (and other rows with `submenu`) used the same menu replaced by a level with a Back row and Escape going back. They are now the theme's submenus (popover beside the row, ArrowRight/ArrowLeft, hover). On a phone the submenu flips by CSS anchor positioning; M3 Menus, Guidelines, Placement: "Submenus are best used on large screens"; check on a real phone.
- **`popup` became `keepFocus`.** A pointer open of a toolbar menu keeps the focus in the text, so the selection stays; a keyboard open focuses the first item. M3 says the first item gets the focus on open, so this is a documented option of the theme Menu, not the default. Its `max-height` under the anchor (`popup`) is gone: the theme's popover flips and scrolls (`calc(100dvh - 2rem)`).
- **Disabled items are skipped by the arrow keys.** M3 Menus, Accessibility, Interactability: "Disabled menu items can receive focus". The theme's `itemsOf` (as before in the editor and the site's dropdown) leaves them out. Gap for the theme Menu.
- **docs/components/menu/code.md** shows markup with `commandfor`/`focusgroup`, the code uses `popovertarget` and `dropdownMenu.script.ts`. Not changed here.

## G3 sheets, Dialog and SideSheet moved onto the theme (2026-12-18)

- **Three copies of the standard side sheet wiring.** `src/useStandardSideSheet.ts` (Media file details, BlockSettings pane), `PaneHost.tsx` `Pane` and `Notifications.tsx` each bind `siteStandardSideSheet` and open or close it. One shared hook for all three is the clean end state; left out here to keep the PR to the two wrappers.
- **The side sheet keeps its last content mounted after it closes.** The deleted `SideSheet` unmounted it when the exit animation ended; `useStandardSideSheet` keeps the last value, so after the first close the body keeps re-rendering while hidden. Cheap fix: clear it once `siteSheetLeft` resolves.
- **A question dialog now lists the supporting text above its notes.** MD3 dialog anatomy (headline, supporting text, content); the one user with both is `askUpdate` in `AppList.tsx` (breaking-change line now above the release notes).
- **`ask.tsx` and `NewListDialog.tsx` call `showModal()` themselves.** The theme's `siteDialogControl(el).open()` adds the scroll lock and light dismiss; not used yet.

## Navigation rail (found 2026-12-18, thread "Move editor rail and drawer items to shell", PR 1929)
- Docs name `mo-nav-rail--collapsed`, `--expanded`, `--modal`, `--right`; the code has `data-expanded`, `mo-nav-rail__modal` and `__hide`. BEM migration of the rail decides which wins.
- `openFrom` (left or right) is in the docs and not in the code: the modal rail always opens from the inline start.
- Docs: a fold-out page in a collapsed rail opens its sub-pages in a menu beside its icon. Code: no collapsed fold-out; a fold-out page in the rail is the expandable list row (`ListItem expand`, `expandToggle.row`) with its nested items, so the row folds and the page's own link is not on the row (docs: "the page's row folds them in and out"). The page itself must be reachable another way (e.g. first nested item).
- Docs' `Panel` nesting and `tabs` (`Header`, `Rail`) are not in the rail component.
- The editor's modal drawer closes on a swipe (`swipeCloses`); the docs name no swipe, so the rail has none. Decide when the shell moves to the rail.
- Site code (`MobileMenu.tsx`, `Header.astro`) still draws `NavigationDrawer`; `theme/ui/NavigationDrawer.tsx`, `navigationDrawerControl.ts` and `navigation-drawer.css` go once the editor shell and the site menu are on the rail. `lib/drawerKeys.mjs` is named after the drawer and the rail's key handler reuses it.
- m3.material.io's navigation rail pages could not be read by a plain fetch (title only); the rail's levels and fold-out follow the docs, not a read of M3's pages.

## G3 buttons, part 2: tooltips (2026-12-18, thread "Replace editor button wrappers")

`IconButton`, `IconLink`, `ToolbarButton`, `useTooltip` and the `.mo-editor-tooltip` rules are gone from `src/ui.tsx` and the editor CSS. The 52 call sites of `IconButton` and `IconLink` are the theme `IconButton` inside the theme `Tooltip` (`text` = the label, plus the shortcut where there was one). Press and hold on touch, the 500 ms pause and the top layer come from the theme Tooltip (PR 1924).

- **`ToolbarButton` moved into `src/MarkdownEditor.tsx` as a private function** (its only user; the text bar sets ARIA state, a disabled reason, a text and a count variant). It goes with `MarkdownEditor` in round 8. The Parts gallery entry for `ToolbarButton` (and its `use.toolbarButton` text) is removed.
- **`scripts/names.known.json` still lists `mo-editor-tooltip`.** It is a locked file, so the stale line waits for the owner's approval; nothing uses the class.
- **Each icon button now has a wrapper span** (`mo-tooltip__anchor`, `inline-flex`). Layout that selected an icon button as a direct child (`.x > .mo-icon-button`) would miss it; the local screens runs (text bar, toolbar box, density, dashboard) found none; CI runs the rest.
- **`aria-describedby`:** the theme Tooltip sets it on the button, so a screen reader may read the label as name and again as description (inference, not tested). Accessibility comes with the base theme; noted.
- **Disabled icon buttons (assumption, not tested):** the tooltip listens on the wrapper span, so a disabled button's tooltip may behave differently from before, when the button itself held the handlers; Firefox and Safari handle pointer events on disabled buttons differently. Not tested in any browser.
- **Selected icon buttons:** the five that toggle (`seo`, lock, filter) pass an icon element, not a name, so they keep their icon when selected (a name would draw the filled glyph).

### G3 menu wrappers (2026-12-18, thread "Replace editor list and menu wrappers")
- `SiteMenuItem` / `SiteMenuDivider` aliases in `src/themeUi.ts` stay: ActionParts, NavigationParts and SelectionParts (`SiteSettingRow`) still import the Site* aliases instead of `@theme/ui/*`.
- `MenuRow` stays in `src/ui.tsx`: the choice-parts thread made it its own row (SettingRow + TextFieldButton + Menu) and removed ChoiceMenu. Needs a theme part (small select button in a setting row) or Lars's yes for the custom row.
- MarkdownEditor holds a local `glyph` helper (icon component -> element) at six menu rows; icon tables there still hold components. Goes with MarkdownEditor's replacement.
- AddFieldMenu renders `ICONS[k.id]` unguarded: a new kind in `lib/ownList.mjs` without an icon would throw.
- **G3 chrome, TopAppBar (2026-12-18):** the wrapper is gone from `ui.tsx`; the theme AppBar sets the on-scroll state (`trackScroll`). The safe-area inset (`mo-editor-app-bar-inset`) and the measured clearance (`--mo-editor-clearance-top`) stay editor-only in `src/editor/shell/ScreenAppBar.tsx`, because the hook has to mount with the bar. Decide whether the theme app bar should own the inset and clearance for sites too.

## A block counts the grid columns it covers (Lars 2026-12-19; docs: foundations/layout/breakpoints#window-and-columns, PR 1949 into `feature/container-breakpoints`, replaces PR 1941's container-query rule)

- **Decision (docs):** the page frame and navigation follow the window with all five breakpoints (`@media`). A block counts the grid columns it covers (4, 8 or 12: its pane's count unless it covers fewer), with no pixel width and no container queries. A block's `breakpoints` use that count: 4 columns compact, 8 medium, 12 large (keys `medium` and `large`). Expanded and extra-large can't be told apart inside a block (accepted by Lars; "if it is a problem we can change it later"). `.claude/skills/material-3/deviations.md` still has PR 1941's container-query text; update it when Lars opens the skills again.
- **Block `breakpoints` are not applied by any code.** A grep for `breakpoints` in `src`, `lib` and `theme` (2026-12-19, on `main`) finds only the editor's window-size preview and the menu layout. When built, they read the block's column count, and existing data with an `expanded` or `extra-large` key on a block has no meaning (no migrations: docs lead).
- **`columnSpan` code:** PR 1943 builds it for the Cards block (`--mo-comp-grid-columns`, no container queries). Other blocks still use window media queries.
- **`--mo-comp-grid-columns` has two meanings (PR 1943 code review, not checked beyond a grep):** the window's 4/8/12 columns (set on `.mo-body`, `.mo-page__text.mo-has-side`, `.mo-page__side`, the editor text) and the `.mo-grid-2/3/4` / editor swatch grid's own count. A Cards block inside one of those cells would count the smaller number. No code uses `.mo-grid-N` today (grep of theme, src, docs), so nothing breaks yet; a separate token name needs Lars's yes. Cards outside `.mo-body` (a dialog or portal) fall back to 4 columns, one card per row. The editor text counts 8 from medium and never 12 (Lars's model); the site has 12 beside no pane. `sizes` of a card image still assume the old widths.
- **Overlap with the spike C0b conversion:** it converts all width `@media` rules to `@container page` so the editor can show a page at a chosen size. That stays valid for the page frame and navigation (they follow the page container, which is the window on a site). Whether the editor frame also needs the block column count to follow the frame is open and is for the architecture thread; not checked.
- **`sizes` and `<source media>` stay on the window** (they can't read a block's columns). In a narrow pane the browser may load a larger image than needed; `develop/media.md` says so.
- **Generated page:** `docs/styles/motion.md` comes from `scripts/gen-styles-pages.mjs`; its example key changed from `expanded` to `large`.

## Navigation rail and sidebar blocks (2026-12-19, thread "Build the nav rail block in the editor"; docs PR 1940, sidebar block PR 1944)

- **`componentType` value `NavigationRail` is not registered.** `NavigationSidebar` is (PR 2180, merged 25 Dec). The collapsed rail block doesn't exist.
- **The header can't place the sidebar block** and still draws its own menu button (`HeaderMenuButtons`, `MobileMenu`, `NavigationDrawer`). Header files are the header thread's.
- **Missing for the sidebar block, per the docs (25 Dec, PR 2180):** `nesting: FoldOut` (it only steps through sub-pages), `breakpoints`, `tabs: Rail` (after 0.20).
- **The sidebar block offers only Main menu and Mobile menu** (`src/standard/navigationsidebar/index.tsx`). The docs let its `source` name any menu (`docs/components/navigation-rail/data.md`), and the Menu screen can create more (PR 2180).
- **The sidebar block's `side` setting is still offered in an app bar's left or right area,** where the area decides the side and the docs say the block has no side setting (PR 2199). No editor screen edits header area blocks yet; hide it there when one does.
- **Shared parts for the sidebar and Menu blocks (PR 2180 review):** the main/mobile menu field, its strings and the menu's name are in both blocks; `NavigationRail` has no menu-button component for an outside button, takes its levels flat (the block flattens the menu), and its `ref` and `onKeyDown` props have no caller left.
- **The expandable list row has no link to its own page.** The block adds the entry's own page as the first sub-item of a fold.
- **Media-query hook is a copy.** `theme/ui/Search.tsx` and the editor's `useAtLeast` in `src/ui.tsx` each read a breakpoint.
- **`NavigationRail` (React) has no close-on-link rule and no focus return for `expandedBehavior="hide"`.** `navigationRail.script.ts` has both; `theme/blocks/NavigationSidebar.tsx` adds its own (a link closes a modal rail, focus returns to its button).
- **No `backend` marker** on the editor parts of the main menu yet (`src/editor/` has no marker, see the Layers section).
- **Nav Rail trailing side (PR 1945):** the sidebar block passes `side="trailing"`; the header's own menu (`openFrom`) doesn't. The trailing rail's edge line is a physical `inset 1px 0 0` (as the leading one's `-1px`), so neither mirrors in right-to-left. `docs/components/navigation-rail/code.md` lists variant classes the code does not emit (`mo-nav-rail--modal`, `--collapsed`, `--expanded`); the code has `mo-nav-rail__modal`, `mo-nav-rail__hide` and `[data-expanded]`.
- **CI flake, editor sections-list check (`screens`):** "1280px danger in the sections list: 'Social media' is marked, not Danger" failed on PR 1942 and PR 1947 (2026-12-19) with no related change; a re-run of failed jobs is expected to pass. Needs a root cause (likely a timing or selection race in the check). Earlier flake of the same kind: `checkSettingsAndMenu 1280` "the cog must not be selected" (PR 1944).

- FAB size: `theme/styles/ui/fab.css` and `fab-menu.css` size the FAB with `--mo-comp-fab-size` (never defined, fallback 3.5rem), but the docs page `docs/components/fab/fab.md` documents M3's `--mo-comp-fab-container-height` and `-width`. The footer room (PR 1950) already reads `--mo-comp-fab-container-width`. Code should use the M3 tokens (found while replacing the invented FAB tokens).
- **Trailing sidebar's close button** shows the leading rail's `keyboard_arrow_left` (`theme/ui/NavigationRail.tsx`), so it points away from the trailing edge.
- **Header `scrollBehavior` per breakpoint:** the code reads `scrollBehavior` (Sticky, Static, HideOnScroll) from `header.json` as one setting for the whole site (PR for the header scroll setting, 2026-12-19). `docs/components/app-bar/data.md:18` lets `breakpoints` override it from a larger window up, but the header has no `breakpoints` in code at all. HideOnScroll needs the scroll-state query (Chrome and Edge 144+); other browsers keep the header in place. A Static header leaves the side pane's sticky `top: 6rem` (`theme/styles/site-page.css`) 2rem too low, and the editor's own app bar has no setting (static).
- **Backend app bar: HideOnScroll chosen, not built (2026-12-19):** `scrollBehavior` lives in the shared `TopAppBar` (prop → `data-scroll-behavior`, rules in `theme/styles/ui/top-app-bar.css`), and only `Header.astro` (site-only) passes it from `header.json`. The editor's bar is `ScreenAppBar` (`src/editor/shell/ScreenAppBar.tsx`), position static, no setting; Lars chose HideOnScroll for it. The backend bar's PR passes `scrollBehavior="HideOnScroll"` and must check `useScrollClearance` (`src/ui.tsx`, measures the bar's `offsetHeight`) still works when the bar hides. The header block is not yet one block for the frontend and the backend (project rule 17, `docs/develop/layers.md`).
- **Site menu in the header (2026-12-19, Lars: "Later, own change"):** the header rebuild keeps today's dropdown menus, the mobile menu and `menuSide`. Switching the site menu to the nav sidebar block (plans/0.21.md 3a5) and `menuSide` to the menu's `openFrom` is its own later change.

- Header blocks (slice 1, feature/header-blocks): the docs (`docs/components/app-bar/data.md`) say the header's `text` holds Buttons and Search blocks, a phone is a Buttons block with a `tel:` url. Code: `header.json` `text` holds only Buttons blocks (`<div data-block>` lines, not `::block{#id}`); a phone is `to: 'phone'`; Search is still the fixed `search` object (`HeaderSearch.tsx`) because no `search` standard block exists in `src/standard`. Read: site/header.mjs, defaults/collections.ts (`header-button`).
- Header live preview: the Globals › Header preview (`src/headerPreview.mjs`) no longer redraws the buttons when `text` changes; the footer has no live preview either. They show after saving.
- The phone button was a number with an icon that linked to the contact page on a computer and called on a phone (`HeaderPhoneButton`, removed). It is now a Buttons block item (`to: 'phone'`, always `tel:`).

- Gateway storage (0.20 slice 5, slice 1, claude/project-thread-56mtnx 39af8f5): `docs/develop/gateway.md` and `data.md` say the storage contract returns what its table says or an error with `denied`, `rate-limited`, `conflict` or `failed`, but name no envelope. Code (`lib/gateway/storage.mjs`): `{ ok: true, value }` or `{ ok: false, error: { code, message, documents? } }`, the shape `gateway.api.fetch` uses for `ok` and `error`. Not in code: `gateway.media` and the rest. `usage` and `history` are account-only here; the docs don't say who may call them. Decide the envelope name (`value`) before more code uses it.

- Live loader (0.20 slice 5, `lib/storage/liveLoader.mjs`, claude/project-thread-56mtnx): `data.md` says the loader "fills in every reference on a page with one query". Code: it fills them through `list` with an `any` filter on `"@id"` (no `ids` operation in the docs), which scans `json_extract` and not the `id` index, takes 40 ids a query because D1 binds at most 100 values and each rule binds two, and runs one round for each level of references (a card's page, then that page's image), at most 3. An `ids` option on `list` (`id IN (...)`, indexed, 99 a query) needs a docs change to the operation table. Not wired into the site: no `live.config.ts`, no adapter (no dependency was added), pages still on the glob collections.

- Gateway storage, missing document (0.20 slice 5, PR 1968 review): `publish`, `restore` and `delete` in `lib/storage/storage.mjs` read `row.data` of an id that does not exist and throw a TypeError, which the gateway returns as `failed`. The four codes in `gateway.md` have no "not found". Decide the code (or that `get` returning nothing is enough) before the editor and MCP depend on it. A visitor's `failed` message is now fixed text.

- Word clash `template` / `layout` (0.20 slice 5, Markdown import): the frontmatter key `template` (`single`, `full`, `sidebar-left`, `sidebar-right`; `lib/page-template.mjs:1`, `site/content.config.ts:58`, a theme's `templates` list) is a page's frame with or without a sidebar. In the docs `layout` is a reference to a layout row, a `WebPage` with `layoutFor` for one kind of page (`data-model.md:385`, `content-types.md:52-75`), `supportingPane: true` on a layout allows the supporting pane, and "template" means saved blocks (`templates.md:47`). The docs have no left or right sidebar (the supporting pane is stored once) and no `full`. No file in demo or starter sets `template`. Not mapped until decided.
- Blocks in file content that have no data-model form yet (0.20 slice 5, found in demo/starter content on main b0391ca): 175 `<div data-block>` uses hold an `ItemList` (cards 64, buttons 32, list 29, expand 18, carousel 17, table 9, steps 5, video 1, tabs 1) and can become block rows with `::block{#id}` lines. 28 uses have no model: testimonials 8, pricecards 7, posts 7, cookies 3 (data-worklist slice 4 open items). The Markdown import cannot take them; they must be moved to their models, or taken out of the demo, before the file pages are removed.

- Markdown import (0.20 slice 5, `lib/storage/markdownImport.mjs`, `transfer.mjs`; claude/project-thread-56mtnx): `cli.md` says `morpheme import` turns "Markdown pages with front matter into pages, with their text in `text`". Code also (a) makes a `BlogPosting` of each file under `blog/` (address `/<slug>/`, as the site serves posts today), (b) turns each `data-block` div whose props are an `ItemList` (or an old form of one of the `ITEM_LIST_BLOCKS`) into a block row with `::block{#id}` in `text`, giving `@id`s to every array element, (c) turns each `image` path or inline `ImageObject` into a media record by `contentUrl` (one per file, `width` and `height` are not read: the media gateway does that, slice 7) with the use as `{ "@id", ...overrides }`, and (d) refuses the whole import, saving nothing, for a block with no model or a front matter key with no name. The loader's `isReference` only fills a reference with exactly one key, so a use with its own `description` or `caption` is not filled yet. Run on demo/src/content with the five unmodelled blocks removed: 27 pages, 10 posts, 175 block rows, 30 media records, 242 documents saved. The starter itself cannot be imported: its blog page holds a `posts` block and its privacy page a `cookies` block. `template` is warned about and not kept; `updated` is replaced by the import time. The page address of the standard pages (home, blog, 404) stays `/<file>/`: `standard-pages.json` moves with the globals (slice 6).

- Explanatory comments in the first slice-5 files (PR 1968, merged): `lib/gateway/storage.mjs` has JSDoc prose where CLAUDE.md allows type docblocks only. Not fixed in the PRs that followed, because it is its own change.
- Live loader (PR 1973 review): the cache hint is one for the whole read, not one for each entry, so editing one post purges the cached entries of the others; and an old address in `previousUrls` returns the entry (as `get` does), so the page must compare `data.url` and redirect. Neither is built.
- Export and import (PR 1972 review): file work runs all at once without batching; a failed publish leaves the earlier pages live. The `<id>.draft.json` file (a live page's unpublished edits) is code only: `cli.md` and `backups.md` say an export is "every document as a JSON file, by its @id".

## Search block (PR 1975, header slice)

- Nothing reads the Search block's `target` yet: there is no `/search/` page and no gateway storage `list` with `query`. The view keeps `/search.json` as its source (`theme/components/SearchBlock.tsx`).
- The Search block is written as a `<div data-block="search" data-props=…>` line, not `::block{#id}` with its own `SearchAction` row, as the Buttons block in slice 1 (PR 1967). The site does not publish it as the `WebSite`'s `potentialAction` either.
- The stored Search line carries no `@id`, which data.md requires (a short ID from the editor); the `::block{#id}` row would give it.
- The old header `search` field (`header.json`), `HeaderSearch.tsx` and the demo key stay until the header thread wires the block.

## Motion tokens (2026-12-19, PR into feature/editor)

- **Non-M3 ease names:** `--mo-sys-motion-ease` and `--mo-sys-motion-ease-quick` (written only at runtime by `lib/motion.ts`) stay. Their 5 consumers (`progress-indicators.css` x3, `loading-indicator.css`, `card.css`) and the `--mo-sys-ease` and `--mo-comp-block-ease` chains (`tokens/base/sys.css:122,148`, `tokens/material/sys.css:60,65`, `tokens/blocks/sys.css`) move to `--mo-sys-motion-easing-*` and `--mo-sys-motion-duration-*` in their own component PRs; then the two names, their `allowed.mjs` entries and their docs rows go. No component uses the new easing and duration tokens yet.
- **FAB exit:** waits for this PR; it moves the FAB's hide on scroll to `--mo-sys-motion-easing-standard-accelerate`.

## Slice 4b spike: the Cloudflare adapter (2026-12-19)
- `@astrojs/cloudflare` is 14.4.11 (exact) on Astro 7.4.8. Adapter 15 needs Astro 7.5+ (npm peer) and moves from wrangler to `cloudflare.config.ts` and the `cf` CLI: a deploy-tooling change for every Cloudflare site, for Lars when Astro moves.
- `npm run build` of a site with the adapter fails at `morpheme check:content`: wrangler's and @cloudflare/vite-plugin's packages are `MIT OR Apache-2.0`, and the editor has no standard licence text for that expression.
- The adapter sits in the starter in the spike; per apps.md:130 it belongs in the Cloudflare host app, chosen by `deploy: 'cloudflare'`, not in `siteConfig()`.
- wrangler.jsonc `alias` and `build` are ignored when Vite builds the worker; the `@site/*` aliases still resolved in the spike, reason not checked.
- A live collection cannot share a glob collection's name; `live.config.ts` cannot import `cloudflare:workers` at the top (astro sync runs in Node), so the D1 binding is read lazily in each call.
- `imageService: 'passthrough'` and `session: false` keep the adapter from adding IMAGES and SESSION bindings no contract owns; on-demand image transforms are then off.
- Spike, what a site needs besides the adapter: `dist-server` in `.prettierignore` and `.gitignore`; `npx wrangler types` (writes worker-configuration.d.ts, in `.prettierignore`) for `cloudflare:workers` in tsc; a `CONTENT` D1 binding that exists in the account; `astro dev` has its own local D1 state (seed it with `wrangler d1 execute CONTENT --local`).
- `lib/storage/liveLoader.mjs` returns `{ error }` with an `unknown` caught value; Astro's `LiveLoader` type wants an `Error` (tsc error in live.config.ts). Fix in its own PR after #1973 merges.
- On-demand image transforms: nothing in the code uses `astro:assets`, `getImage` or `/_image`; images are made at build by `morpheme images`, so `imageService: 'passthrough'` loses nothing today.
- No Cloudflare host app yet: the adapter (@astrojs/cloudflare 14.4.11, in scripts/starter.mjs hostDependencies), the worker wrapper (starter/src/worker.js) and the astro.config options live in the starter, not in a host app chosen by the deploy contract. starter/wrangler.jsonc keeps `alias` for `npm run check:worker` (scripts/worker-modules.mjs), which the Vite build ignores.

- Header Search (slice 1b, feature/header-blocks): the Search block is a line in header.json `text`; Header.astro splits it from the Buttons lines by line (`headerBlocks`, site/header.mjs) so the search stays in the bar at every width and the buttons stay out of it below 600 dp and in the drawer. Docs say blocks in `text` are `::block{#id}` lines and the header's blocks go in one trailing slot; code uses two wrappers. The old `search` key is no longer read. The Globals › Header preview does not redraw the search either.
- Backend footer links (2026-12-19, PR for footer-plain-links): Lars: links come from a menu, not in place yet, so built without. Docs: footer bottom row is a buttons block of text buttons; code: the editor's FooterLinks.tsx draws plain .mo-link anchors from FOOTER_LINKS (lib/footerLinks.mjs), status link with its dot. Open: 48px target card (screens check checkFooterTargets, scripts/screens/site-checks.mjs:128-169, fails on plain links until Lars answers).
- Database pages (2026-12-19, slice 4a): the page at an address with no file is a plain document (name, description, text), because the theme's Base layout can't run on the Worker: site/pageColors.ts needs fs, sharp and the sandboxed page-colors hooks. PageLayout and Base move to the model with plan slice 5 (0.20-slice5-plan.md, "Remove file pages and glob collections"), which has to make page colours a build or save step first.
- Database pages: blocks (`::block{#id}` lines) are left out of the text, not drawn; no JSON-LD, no sitemap entry, no `noindex`/canonical handling, no image sizes.
- Database pages: no cache hint is passed (Astro.cache) and nothing clears a page on publish, so each request reads D1. Waits on the editor save path (publish clears by the loader's cacheHint tags).
- Database pages: the text is drawn by lib/markdownLean.mjs, not markdownHtml (lib/inline.ts): `createMarkdownProcessor` imports shiki statically, so the Worker went to 14465 KiB raw / 2769 KiB gzip with it (`wrangler deploy --dry-run`, `syntaxHighlight: false` changed nothing), and 2728 KiB / 645 KiB with the lean one (the adapter and Astro's handler alone are about 2043 KiB / 511 KiB). It uses the same rehypeSanitize, emphasize, checklist and align plugins, and a test compares hostile input from both. Missing on database pages meanwhile: heading ids and code highlighting. Plan slice 5 (pages on the model) decides the one Markdown pipeline and deletes lib/markdownLean.mjs.
- Database pages: the D1 `CONTENT` database has no tables until something writes to it; the loader only reads. Setup and seeding come with the editor save path (0.20 editor scope) and the demo's seed (4b).
- Worker size, the price of the Cloudflare adapter (`wrangler deploy --dry-run` on the built starter, 2026-12-19): the CMS Worker alone (main = @morphemecms/cms/worker/index.js, as before #1981) 488 KiB raw / 121 KiB gzip; with the adapter and Astro's handler (#1981) 2043 KiB / 511 KiB; with the database route and lean renderer (#1986) 2728 KiB / 645 KiB. A cold start on a real Worker is not measured. check:starter prints the size on every run. Idea not tried: load Astro's handler with a dynamic import in src/worker.js so file and CMS routes don't pay for it.
- Worker size: cold start is unmeasured, and a real number needs a deploy (the demo after slice 4b; "Worker Startup Time" on `wrangler deploy`). A dynamic import of Astro's handler in src/worker.js was tried: local cold start 1628-1714 ms static vs 1698-2027 ms dynamic with `wrangler dev`, and the bundle grew to 4110 KiB raw / 943 KiB gzip, so it was not made a PR. The local measure is dominated by wrangler's startup.

- Header app bar variants (slice 2, feature/header-blocks): `componentType` (SmallAppBar default, Medium/LargeFlexibleAppBar, SearchAppBar) is stored in header.json and picks the TopAppBar `kind`; Small keeps today's row (menu button, logo, inline nav links, search, buttons), the other three put the menu button (always, at every width), the title row and the Search block and buttons in the slots. Not built: (1) the tabs row under the title row when the menu's `tabs` is `Header` (overview.md "Menu tabs"); (2) the flexible bars' shrink to the small height on scroll (`data-collapsed` is never set; overview.md "Flexible app bars"); (3) `breakpoints` (slice 4); (4) the live preview in Globals › Header does not redraw a changed app bar; (5) `menuSide` and the inline nav links apply to Small only, the docs do not describe inline nav links in any variant (small.md, medium-flexible.md and search.md show only the "Open menu" button); (6) the bar of "Mobile menu" (`.mo-mobile-nav`) is hidden from 75rem in every variant.

- Backend app bar HideOnScroll (header-blocks slice 3, PR 1991): docs/lars: HideOnScroll for the backend bar. Code: every backend screen hides it except the page editor (`EntryForm` passes `appBar="Static"` to `FormFrame`/`Screen`), because the text toolbar (`.mo-editor-tools-bar`, src/editor-settings.css:1305) sticks at the same top edge and a returning bar covers it (Lars confirmed 2026-12-20: the page editor's bar is static). Other form screens with a markdown field (header, footer, company text) still have the collision; a per-screen choice or an offset for the toolbar is the open change.

- Header `breakpoints` (header-blocks slice 4): docs (components/app-bar/data.md:18, foundations/layout/breakpoints/overview.md:78-95) say a breakpoint can set `componentType`, `text`, `scrollBehavior`, `readingProgress`. Code (site/header.mjs `headerBars`, Header.astro/HeaderBar.astro) does all four, one `<header>` per changed size, hidden by media query (theme/styles/site-header.css). Missing: Globals > Header has no per-size editing (code-gaps.md "window-size switcher only previews"), so `breakpoints` is set in `src/data/header.json` only; the editor's header preview (src/headerPreview.mjs) draws the compact bar only; the menu's own `breakpoints` (`nesting`, `tabs`, `openFrom`) are not read; `menuSide` is not changeable per size (docs do not list it).

- Why the adapter build lowers `:dir()` (found on #1994, 2026-12-20): a site built with `@astrojs/cloudflare` turned `:root:dir(rtl)` into a `:lang(ae),:lang(ar),…` list in `motion.*.css`; the same site without the adapter kept it. #1998 sets `vite.build.cssTarget` (Chrome 123, Edge 123, Firefox 120, Safari 17.5, the Baseline widely available floor for `light-dark()`), which fixes it. Not traced: which target the adapter's Vite environment uses by default (Vite 8's `build.cssMinify` is `lightningcss` for a server consumer, `node_modules/vite/dist/node/chunks/node.js:35418`; its default CSS target is Chrome 111, line 746). Without a target the built CSS also had 12 `--lightningcss-light` hacks and 25 `:lang(ae)` lists on the demo.

- Two sources for the menu, mobile menu, footer, header, business and site settings (0.20 slice 6, 2026-12-20): `morpheme import globals` (`lib/storage/globalsImport.mjs`) copies `src/data/menu.json`, `mobile-menu.json` and `footer.json` into the rows `menu`, `mobile-menu`, `footer` and a list block. Menus are documents everywhere since 25 Dec; for the rest, sites, themes and the editor still read and write the files (`defaults/collections.ts`, `site/*`), and nothing reads the rows yet, so a change in one is not in the other. Rule until the file pages go: nothing reads both for the same page. Not mapped: `enabled` of the menus (the site row's `mobileNavigation` says which menu a narrow screen shows, so it moves with the site row), the footer's `contactHeading`, the header button (`header.json` `button`). Ids made from keys (`menu:1`, `footer:block:1:2`) are the same on every import.
- File page removal waits on the blocks (price cards are removed, PR 2003) without a model form (testimonials; posts, cookies). For posts the plan records Lars's decision 2026-12-16 "Posts move into the Blog app instead of being converted in core"; the cookies block's home (core or the Cookie banner app) is not decided in the sources I read.
- Site row fields not imported (0.20 slice 6, `morpheme import globals`): `inLanguage` and `url` live in `src/site/config.ts` (`locale`, `domain`, a TypeScript module read by the build's loader, not by the CLI), and `colors.json` beyond `dynamic.source` (stored as `colorSource`): the `variant`, `contrast`, `harmony`, `secondary`, `tertiary`, `kept` and `sourceLocked` of `dynamic` have no field in the docs, and the saved light and dark roles are derived, so they are not copied into `tokenValues`. Header: the file's `button` is not mapped to a Buttons block. Organization: `role`, `cvr` and the `share*` flags have no field in the docs.

## Testimonials (0.20 slice 4, claude/project-thread-if0ymv, PR 2000 docs merged, PR 2004 removal)

- Lars 2026-12-20: remove the Testimonials block now, like price cards, and rebuild it with the apps. The block's code, styles, editor entry and demo uses are removed in PR 2004; the rebuild is the Testimonials app (`docs/apps/testimonials.md`): each quote a `Review` row, shown by any block through `source` and a `filter` on `keywords`. Nothing reads `/testimonials/` until the app exists.
- Kept until the Testimonials app exists (Lars, card 2026-12-20 08:16Z): the editor's Testimonials list (`src/standard/testimonials/list.ts`), the demo's `src/data/testimonials/`, the `testimonials` context of the editor (`TestimonialRow`, `testimonialsOf`, `FieldContext`, `BlockData`), `site/testimonials.ts` and `defaults/standard.ts`, the `testimonialsPath` setting (`lib/siteSettings.mjs`), the tag checks (`tagUses`, `defaults/rules.ts`), the `testimonials` source of List and Expandable list (`standard/rows`). Nothing draws them but the Testimonials list screens and those two sources. The Testimonials app replaces them.
- Locked files still naming removed things: `scripts/names.known.json` (`mo-block-testimonials`), `scripts/type-scale.known.json` (`testimonial.css`, `prose-testimonial.css`). Left as they are: stale entries are harmless and the app rebuild uses the same names again (architecture thread, 2026-12-20).
- Held for Lars, from the app page: `content-types.md` (the Review row of "What a display shows") says nothing of `reviewBody`; a Review shows `reviewBody` as the supporting text only if he agrees, and the base reads `description`. A Cards entry needs a heading (`check:content`), but a `Review` has none.
- Not in the app page's spec yet: a cut for a long quote, a tag filter, whether each quote has a page.
- File page removal: the demo has no testimonials uses left; the blocks still without a model form are posts and cookies (price cards are removed).
- The `Review` row in `content-types.md` (show `reviewBody` as supporting text) stays held until the Testimonials app is built; the rebuild is in `plans/0.20.md`.

## Price cards removed (0.20 slice 4, 2026-12-20, PR 2003 into feature/content-in-database)
- Lars 2026-12-20 07:50Z: "You can just remove the price cards". Removed outright: block code, editor view, texts, all `.mo-block-pricecards__*` CSS, demo page and the 6 demo uses, screen checks, the public specifiers `standard/pricecards/view` and `/load`. No model form, no migration. Rebuilt in the Products app.
- What the plan layout lost until the Products app brings it (open product choices for Lars, one at a time): (a) highlighted plan, suggestion `containerColor` `primary-container` on a filled card block; (b) badge, suggestion the item's `disambiguatingDescription`; (c) included points, suggestion `additionalProperty` PropertyValue with `value` true; (d) a price that is text, suggestion "Free" as price 0 and "Custom" as no `offers`. Also lost: the price as the card's headline, the check list, the 4-up limit. schema.org has no field for highlight or badge.
- Left over: `scripts/names.known.json` still lists `mo-block-pricecards` (locked file, needs the `locked-files` approval to remove). `src/inlineRows.mjs` `tidy` (empty lines of a text list in a row) may serve no block now. `site/blockTexts.typecheck.ts` reads `blockTexts.pricecard` (stale before this change).
- Docs: PR 2002 (merged c070ed2) changed the docs to "a card shows the price", which matches the code; Lars has not said keep or revert. The `blocks.md` Carousel row still has `-` for price and unit, not checked against the carousel code.

## Subtypes fall back to their parent's facts (0.20, 2026-12-20, Lars's go to the architecture thread pending)
- `lib/itemFacts.mjs` `FACTS` looks up the exact `@type`, so a `Restaurant` or `MusicEvent` shows the base only. Article and NewsArticle are written out next to BlogPosting. The parent map belongs to the type catalog (`apps.md:60`, slice 11): LocalBusiness alone has about 130 subtypes in schema.org, so a map is generated from the vocabulary, not written by hand.
- Not shown: a `DefinedTerm` as `jobTitle` and an `employmentType` list: `flatOf` (`lib/itemTypes.mjs`) keeps them whole in `itemData` and `factsOf` ignores them. A `PostalAddress` `address` and a `Place` `jobLocation` show, read from `itemData`. `employmentType` reads "Full time" in English on every locale (no `siteT` text yet).
- The backend can't fill the new fields before 0.21: `ITEM_TYPES` and `TYPE_FIELDS` (`lib/itemTypes.mjs`) and `src/standard/itemTypeFields.ts` list the six editor types only.

- Pages from the database are drawn on every request (2026-12-20): the response has no `Cache-Control`, so the edge keeps no copy, and `cacheHint` (ids, lastModified, `lib/storage/liveLoader.mjs:72`) is returned but nothing turns it into a header or a purge. Lars (2026-12-20 12:19 CET, "Agreed. This is a job for the gateway save path"): keep the rendered page and purge it from the gateway save and publish step. Built with slice 8 and the editor save path; Astro's and Cloudflare's cache API not checked yet.
- Caching pages from the database is also about Worker cost (Lars, 2026-12-20 12:20 CET: "It is also a question on lowering worker work load which cost money"): each uncached request runs the Worker and reads D1. Sizes and request counts not measured; Cloudflare's pricing not checked.
- Cancelling a scheduled change (2026-12-20, slice 8a): data-model.md says a scheduled revision "is kept until it's published or cancelled", but no storage operation cancels one (`delete` works only on archived documents). `save` with `publishAt` and `publishDue` exist; nothing calls `publishDue` yet.
- Archived address answers 410 Gone (2026-12-20, slice 8e, not built): data-model.md says an archived page's address answers 410, but a visitor read finds only published rows, so `pages/database-page.astro` answers 404 for an archived page. Needs a way for the storage code to tell "archived" from "never existed" to a visitor read without returning the row.
- Change sets (2026-12-20, slice 8b): built in `lib/storage/storage.mjs` (`save` with `changeSet`, `publish` of a set, `archive` of an open set discards it). Not built: the MCP `list_change_sets` and `publish_change_set` tools (MCP write tools), and the editor's review of a set. A scheduled change inside a set is refused.

### Backend save path through the gateway (0.20 thread, 2026-12-20, PRs 2015–2018 on `feature/save-path`)

The docs already say the editor saves through the gateway's storage contract (data.md "Saving"); the code does it for pages and posts only, through a translator to the editor's Markdown files. What is not there:
- Globals (header, menu, footer, site, supporting pane, fab, notice) are still files in the editor: there is no way from documents back to the data files, and `documentsFromGlobals` leaves fields out (PR 2006 list). Own slice.
- Pages with a block that has no model form (posts, cookies), a `template`, merged `categories` and `keywords`, or an image caption/focal point inside a block stay files (`placed: "git"`); an existing database page that gets one is refused with the reason. Goes away with the blocks' models and the page editor working on documents (0.21; delete `lib/storage/markdownExport.mjs`, the `isPageFilePath` branches in `src/github.ts` and the database branch in `worker/autosave.js`).
- One draft per page in the database: a live save is refused while the page has unpublished changes; no named versions (`src/drafts/<page>/<id>.md`) and no taking a published page back to a draft for database pages; a scheduled change from a waiting file is saved as a plain waiting version (the gateway has `publishAt`, the editor's file form has no way to say it).
- A save of git files and database pages in one call is two calls, not atomic; the git commit message is dropped on page saves.
- Blocks are matched to a page's existing block rows by position (the editor's Markdown has no block ids); a row another page also uses refuses the save.
- A page that is both a file and a row lists twice in the editor until the file is deleted; the CLI import does not delete the files it imported.
- A database page with blocks saves and publishes through the route, but the public route draws only its text: `pages/database-page.astro` removes the block lines and does not use the theme's `PageLayout` (the layout imports `site/pageColors.ts` with `sharp` and `node:fs`, which cannot run in the Worker). Found by the local end-to-end test (0.20 thread, 2026-12-20). Cost read in `plans/0.20.md`, open points.
- The editor's Publish after Save sent the page and the removal of its waiting file in one call; the route refused it until PR 2020 (removals first).
- A new page autosaved before its first save still flushes to git (`create`/`to`): a stale draft file remains if its first save lands in the database.
- Not tested: `cache.purge` from the CMS Worker's own route on workers.dev, D1 through the route, cold start and CPU of the route, a browser against a Worker with D1 and a real login. The demo's editor (service worker) answers `/api/content/head` as "no database", so the demo D1 is not editable yet.

- Gallery page not built: `imageOpensIn: gallery` (Lars 2026-12-20, field decided with the architecture thread, docs in the image grid PR) opens a full-screen gallery page that no code or sketch has yet. The base theme's `theme.json` keeps `lightbox` as its `imageOpensIn` default until the page exists; the docs say `gallery`. The theme default in `theme.json` is not read by any code yet. The lightbox's look moves to the full-screen carousel layout in the carousel viewer thread. Assumption, not Lars's word: the gallery page is core's (drawn in the theme's tokens), so every theme has it for the fallback; checked in docs only, nothing is built. Until the page exists, the code falls back to the lightbox, while the docs say `gallery`.

- Expandable list: the expand icon is the row's own; M3 lists/guidelines says a trailing icon is non-interactive and an action is an icon button. Check against M3 when that component is next changed (architecture thread ruling 2026-12-20, colour scheme sketch).

- Dynamic blocks (PR 2051, 2026-12-22): `typeOfAddress` in `lib/storage/buildGateway.mjs` maps only `'/blog/'` to `BlogPosting` (Morpheme's choice); slice 11 (apps contract) gives every content type its address, then this map goes. `page:` and `site:` sources (headings, related, media, sameAs, menu, cookies, comments) read nothing yet in `readDynamic` (`lib/dynamicBlock.mjs`). The block fields and `lib/ownList.mjs:296` ("A block reads the list ... which does not exist") still know only the old rows system: a dynamic block fails `check-content` until the shared Static | Dynamic settings group exists. A dynamic block on a file page shows the posts as of the last build. Default order newest first is assumed (Open questions in blocks.md).

- Color schemes (colour thread PR 2, 2026-12-22): docs (`data-model.md`, `content-types.md`, `themes.md`, `cli.md`) say `ColorScheme` rows, `WebSite.activeColorScheme`, and the importer writing a scheme from `colors.json`. Code: `lib/storage/globalsImport.mjs:123,129` still writes `colorSource` on the `WebSite` and leaves the saved roles out; the backend Colors screen (`src/Colors.tsx`) and the frontend read `colors.json`, not a row. Slice D of the 0.20 thread (globals and settings as rows) and the colour thread's PRs 3-5 close this.

- 0.20 slice C (2026-12-22): `saveText` on the GitHub provider (lib/storage/githubProvider.mjs) and its forward in `withFallback` are the editor's text door until the 0.21 page editor works on documents; remove both then, with the `git` list in `worker/editor-content.js` save.
- 0.20: `site/astro.mjs` still imports `rehypeDivider` unused; the database-page route builds one gateway wrapper per request.
- 0.20 layout: MobileMenu carries ~630 KiB raw of motion in the Worker; cutting it needs Lars's yes.
- 0.20 slice C (2026-12-22): `worker/publish.js` (scheduled publish of file pages) and `worker/release-post.js` (the CMS's release post, a blog page) still commit page files themselves with `commitFiles`; they belong behind the GitHub provider (`publishDue`, a document save) in slice D / the publish slice.

## Media provider credit (architect, 2026-12-22)
Lars: "No credit is not in the shared data model" (no credit field, no credit rule for pictures, no `showCredit` on the gallery) and "Undplash should be an spp". Checked on feature/content-in-database: core has no Unsplash code. A stock photo library is a media provider app (docs/develop/apps.md:82, :184); Unsplash is only a test example (lib/mediaProviders.test.mjs). The generic provider contract still has `creditParams` and saves `credit` with a picture (lib/mediaProviders.mjs:5, :224; lib/app-contract.md:289). That conflicts with his sentence if it means no credit is stored; not decided, nothing changed. docs/develop/media.md:155 still lists credit as "Later". Whether any provider's terms require a credit is the provider app's concern; not checked.

## Dynamic blocks, Static | Dynamic group on Cards (2026-12-22)
- docs/develop/blocks.md "Make a block dynamic": every entries block shows Static | Dynamic. The code has it on Cards only (src/standard/dynamicFields.ts); steps, carousel, tabs, table and buttons follow, list and expand when the old rows system goes (Lars said yes, own PR).
- `contentTypes` relation (src/App.tsx) lists only `/blog/` (stopgap until slice 11, the content type catalog); a site with another content type cannot pick it.
- The page editor draws a dynamic Cards block with its stored entries, not the entries it reads (the old inline dynamic view is skipped for blocks with `entryMode`: src/MarkdownEditor.tsx `entries`). A backend preview of the read entries is not built.
- lib/changeTo.mjs:184 (`reads = props.from`) still treats any block with `from` as the old dynamic list when changing a block's component type.

- **A theme's `imageOpensIn` default** (docs/develop/themes.md "Defaults a theme sets": the base theme's default is `gallery`, set in `theme.json`): no code reads a theme's defaults yet. `src/standard/cards/opens.mjs` keeps `THEME_DEFAULT = 'lightbox'` and treats `gallery` as the lightbox, because the gallery page isn't built (PR 2077). Switch both to `gallery` when the page exists, and read the default from `theme.json`.
- A database page takes the site's name and language from the database row, but og:locale and the JSON-LD still use the built site settings (theme/layouts/Base.astro; found joining the branches, PR 2075).
- **Two lightbox wirings** (PR 2077): `theme/blocks/cards/script.ts` and `theme/blocks/carousel/script.ts` each build the viewer and map an `img` to a `LightboxImage`, and both blocks carry the same seven viewer texts in `src/i18n/en-US/blocks.ts`. Move the wiring into `theme/ui/lightboxControl.ts` and the texts into one group.
- **Image cards in the editor** (PR 2077; for the Media block): a Cards entry of type Image still offers subhead, text and buttons, which the card doesn't draw, and the page editor (`src/InlineCards.tsx`) doesn't draw `caption`.
- **Keyword filter address** (PR 2078): two filtered card blocks on one page share `#keywords=` in the address, so a shared link keeps only the last choice (the old Image grid did the same). The docs don't say how a link names the block.
- **Chosen tags drop a hand-written filter** (found joining the branches, 2026-12-23): `toItemList` in lib/itemList.mjs writes the tags as `filter` and then spreads the kept props over it, so a block whose stored `filter` asks for more than tags keeps that filter and silently drops tags added in the editor. The docs do not say how the two combine.

## File split (2026-12-23, checked on feature/0.20 during the split)
- `Parts()` (src/editor/screens/developer/Parts.tsx) is one 700-line component: splitting it by component family is a rewrite, not done.
- src/InlineCarousel.tsx imports `ratioOf` from `@theme/blocks/carousel/View`, so a theme's own carousel View without it breaks the build.
- Block placement ("where it may go") and the backend mark are docs rules with no field in `SiteBlock` (src/blocks.ts).
- `.claude/skills/patterns/SKILL.md` still names `src/registry.tsx`, `src/useAutosave.ts`, `src/startData.ts`, `src/dashboardStore.ts`, `src/menuOpen.ts` and `src/standard/cards/cut.mjs` (now `cards/logic.mjs`) at their old paths (skills not edited).

## App bar and the frontend menu (2026-12-23, architecture thread)

- docs/components/app-bar/overview.md:56 says a navigation rail sits beside the content from medium on the site; navigation-rail/overview.md:8 and Lars (2026-12-19, plans/0.21.md 3a5) say the site menu is the navigation sidebar block. Fix with the header job.
- Header as component plus blocks (docs updated 2026-12-23): the header takes only Buttons and Search (not Tabs, rail or sidebar); a Tabs block can't read a menu; the Header screen still says "Search and buttons" and "Menu button position"; classes and tokens still say `top-app-bar`; the menu links are drawn by HeaderBar.astro, not by a block.
- Header naming (Lars 2026-12-23 07:04 CET): the CMS says "Header" wherever a person sees it, including the variant field now labelled "App bar" (defaults/collections.ts:772); tokens and classes stay app bar.
- `check:screens` `checkForwardBackwardTransition settings 390 ltr` fails now and then: a `.mo-loading-indicator__shape` (and on CI also editor-enter, scrim and progress animations) runs under the view transition. Seen on feature/0.20 before the Library split (de27d4b, 1 of 6 local runs).
- Menus (Lars 2026-12-23 07:16 CET "Any menu"): the navigation rail and sidebar blocks pick a menu by `{ "@id": ... }` in `source` like Tabs (docs updated); no code reads a menu into the rail or sidebar blocks yet.
- FAB default color (2026-12-23): docs/components/fab/overview.md:20 and M3 say primary container; theme/ui/Fab.tsx:13 and FabMenu.tsx:16 default to `primary`, so every FAB without a chosen color is wrong (feature/0.20 7ae27cbf).
- `check:fast` (`selectTests`) does not pick `src/standard/groups.test.mjs` when a file is added under `theme/blocks/`; CI catches a bad name through `check:source`.
- `theme/blocks/carousel/View.tsx` (`cardOf`) and `theme/blocks/cards/View.tsx` (`LinkCards`) build a card almost the same way: two copies of the same parts, link "more" line and buttons.
- Docs disagree: docs/develop/backups.md:73 says an export includes messages, docs/components/form/data.md:116 says messages are left out of every export and backup unless the owner asks (read on feature/0.20 d1a12096, 2026-12-23).
- Themes change design only (Lars 2026-12-23 12:12 CET): a theme's `blocks/` files no longer replace a block (PR 2101, merged).
- Blocks use mo tokens and classes (docs/components/card/code.md:173; Lars 2026-12-23 12:13 CET): check:content refuses an app's own design values since PR 2102 (feature/0.20). Left open: inline styles (`style={{}}` in app `.tsx`, `style=""` in `.astro`) and SVG are not judged; a zero-offset, zero-blur `box-shadow` ring is refused as elevation while check:css-values lets the CMS draw one; scripts/check-app-css.mjs, check-colors.mjs and check-css-values.mjs each define "raw value" their own way.

## How to make a block (docs/develop/blocks.md, 2026-12-23; read on feature/0.20 7872771, not run)
- Docs: an app block's files are `index.tsx`, `load.ts`, `view.ts`, `View.tsx`, `script.ts`, `shared.ts`, `logic.mjs`, and the build fails on other names. Code: site/theme.mjs blockProblems and src/editor/data/files/appFiles.ts want `viewOf.ts`, also read `Inline.tsx` (no docs page names it) and `lead.ts`, and refuse no other name.
- Docs: `load.ts` and `view.ts` get the stored `ItemList` with references filled, and editor fields are named after the property they edit. Code: blocks get field props like `items[].title` and `text`, converted only for core blocks (lib/itemList.mjs), ours included. A separate job the architecture thread plans.
- Docs disagree (card component): docs/components/card/code.md step 3 gives an app block `mo-block-team` classes, but scripts/check-app-classes.mjs refuses a `mo-` class the CMS doesn't have (lib/app-contract.md:344). docs/develop/blocks.md uses plain names.
- `check:screens` `checkForwardBackwardTransition settings 390 rtl` also fails on feature/0.20 e8891d2: 5 of 32 local runs with eight in parallel, and twice in a row on PR 2101's CI. Needs its own job.
- Backend looks: `src/editor.css` styles `data-look` names (`section`, `card-title`, `urgent`, `section-intro`, `about`, `large`, `note`, `small-note`, `hero-subtitle`, `hero-intro`) that only a theme's `editor/looks.mjs` can set; the shipped one is empty, so only `page-section` is used. Candidates for removal (needs Lars's yes).

## Header as app bar blocks (docs, header plan piece 1, 2026-12-23)

- Docs: components/app-bar, develop/blocks/site-title and develop/blocks/menu describe the approved header plan (pieces and builder notes: architecture/header-plan.md). None of it is built.
- Not in the plan's pieces as written: `alternativeHeadline` and `header` on the `WebSite` row; a default header can't be archived; publish and archive must follow block lines inside `breakpoints`; the Tabs block's dynamic source must refuse a menu; app blocks that name the header also name its areas.
- Type (23 Dec, from code, not seen in a browser): no CSS sets `font-family` from a type role's `-font` token (`--mo-sys-typescale-*-font`), so a theme's brand typeface may not show, although the docs list the tokens and Tokens.tsx shows them.

## Old mobile header removed (2026-12-23)
- `scripts/allowed.mjs` still lists `mo-mobile-nav`, a class nothing draws now. Locked file: drop it in a pull request the owner approves.
- The mobile menu's list is edited under Globals but shows nowhere until the Menu block exists (header plan, piece 7).


## Text styles that pass the check but differ from Material 3 (2026-12-24, text style piece 6)
- Wide navigation bar, label beside the icon (`theme/styles/ui/navigation-bar.css`, `.mo-nav-bar__start`): label large size with label medium letter spacing. `md.comp.nav-bar.item.horizontal.label-text` is label medium.
- Expanded navigation rail (`theme/styles/ui/navigation-rail.css`): label large size with label medium letter spacing. `md.comp.nav-rail.item.horizontal.label-text` is label large.
- Menu item trailing text (`theme/styles/ui/menus.css`): body small. docs/components/menu/code.md names label large.

- **App bar, header follow-ups (2026-12-24, thread "Build the new header"):** `THEME_API` is still 8 though 0.20 removes `@theme/ui/TopAppBar` and renames app bar classes and tokens; raise once before release. A long header button label (like a phone number) overlaps the title and search below about 440px until a header can be set per width (header plan piece 11). The app bar container color repeats the card color-pair selectors per token file; a component-neutral `data-container-color` scope would remove that. `docs/components/app-bar/search.md` still lists search bar tokens with `--mo-sys-measurement-*` names.

## App bar, folding and stacking (PR 2117, 2026-12-24)
- A flexible bar folds at once, without animation; scrolling back up leaves a blank band under it until it unfolds.
- A hide-on-scroll bar above a sticky bar is not counted in the stack, so the sticky bar covers it (`theme/behaviors/on-scroll/onScroll.ts`).
- `scroll-padding-top` is fixed (`theme/styles/base.css`), so in-page links can land under two stacked bars. Settle with header piece 8.

## Blocks inside blocks (header piece 5, 2026-12-24)
- The `::block{#id}` parsing is repeated in `storage.mjs`, `pageFiles.mjs`, `pageBody.mjs` and `markdownPatch.mjs`; one shared function would do.

## Menu block (header piece 7, 2026-12-24)
- docs/develop/blocks/menu/code.md shows `mo-tabs--primary`; theme/ui/Tabs.tsx emits `mo-is-primary` (builder's reading).
- M3's 52dp scroll offset for scrollable tabs is missing (builder's reading).
- A later `dropDowns: false` under `breakpoints` is lost when the block is saved (lib/itemList.mjs, menuTabsBlock).
- The block ignores the menu's `enabled: false`, which today's header honours. Settle in piece 8.

## Found while fixing the random screen check failures (2026-12-24)

- **`useFormSections` `toggle` (one section open at a time) measures one frame after opening, while other sections fold** (`src/formSections.ts`). Same kind of cause as the Sections jump; read from the code, not reproduced.
- **`goTo`'s delayed scroll can override `showBlock`'s scroll to an empty block** (`src/EntryForm.tsx:672`). Read from the code, not run.
- **The backend Color screen may count as unsaved when `colors.json` is missing** (`src/Colors.tsx:110`). Seen in a probe without site files; not checked on a real new site.

- Saving (24 Dec, read, not run): in worker/editor-content.js, a save that fails part way returns no saved ids, and a git conflict after database saves drops `saved`. Details in architecture/database-globals-plan.md.
- Saving (25 Dec): the database can't hold a waiting version of a scheduled page, so an autosave of one stays an autosave (kept 30 days) instead of becoming a waiting version, as on GitHub (worker/autosave.js).

- Shape tokens (24 Dec, seen in a throwaway build by a helper, not rechecked): changing --mo-sys-shape-corner-medium in material/ref.css and base/sys.css left cards at 12px until its @property initial value in base/registry.css changed too; material/sys.css:59 refers to itself.
- Storage: with `storage.content: 'github'` and a `CONTENT` binding, `contentGateway` and `retryPurges` still use D1 (worker/editor-content.js), so a new page fails to save and the cron logs a purge error. Read 24 Dec 2026, not run.
- Deploy gateway (database plan piece 8): no `gateway.deploy.update` and no `deploy: { provider, pages }` setting in code; `pages: 'html'` is later. No `lib/gateway` part for deploy at all (docs/develop/apps.md#the-deploy-contract).
- Sites built from files (24 Dec): two entries that use one picture with different `imageAlt` share one media record id, so a list that fills itself can show the other entry's alt text. Fix in the importer: one record per file, the alt text on the use (`lib/storage/markdownImport.mjs` mediaRef), with the patcher (`markdownPatch.mjs`) agreeing.
- Database pages (24 Dec): a block picture whose reference has its own `description` draws no picture (`liveLoader.mjs` only fills a bare `{"@id"}`), and a record marked `decorative` still gives its description as alt in a block (`lib/itemList.mjs` fromTypedListItem).

## Crop screen in short windows (2026-12-24, thread "Fix missing back arrow in block settings")

- In short landscape windows (667 by 375, 740 by 375) the crop screen's zoom row sits under the Save sheet, also after scrolling (`src/editor.css`, `.mo-editor-crop-page-main`). Seen on the PR 2138 Preview; there before that change.
- Critical CSS (24 Dec, read in code): markup is cut where the first screen ends before selectors are matched, so a `+`, `~` or `:nth-child` rule next to a removed element can be judged wrongly (`lib/criticalExtract.mjs` firstScreen).
- Docs (24 Dec): database sites on Cloudflare need Workers Paid (first-site.md), but data.md still sizes the D1 warning for the free plan by default (500 MB until `storage` gives the paid limit).
- Database connection (24 Dec): `site/content.ts` reads the D1 binding from `cloudflare:workers`, so the database connection is Cloudflare-only until storage providers supply it.

## Menus (24 Dec; docs updated, code not; checked on feature/0.20 dbbfa106)
- The Menu block's settings offer only `menu` (Main) and `mobile-menu` (Mobile), and a new site has no `mobile-menu`. The saved-menu choice (menu plan step 3) must list the site's menus.
- Menu settings: the menu holds only its items and the import writes `openFrom` on the header (done). Docs: `source`, `nesting`, `tabs`, `openFrom` are on the header (`nesting`, `tabs` also on the sidebar block).
- New tab: the Menu block's tabs and drop-downs and the mobile drawer draw `opensInNewTab`.
- Item with no link: header tabs skip an item without an address, also one with sub-items, and the header draws no menu icons (menu plan step 3).
- Editor spec (`.claude/skills/editor/SKILL.md`): updated to list only "Menu" under Globals; code still has "Mobile menu".
- Editor on database sites (24 Dec): Keywords link counts stay 0 and the Colors screen lists only built pages, because both read built HTML.
- Drawn pages (25 Dec): only a `WebPage` row at its own address takes its title suffix and `lang` from the `site` row. Posts, the front page, blog, tags and 404 take them from `src/data/contact.json` and the site config.
- Database sites (24 Dec): `sitemap-0.xml` lists `/` and `/blog/` even when their database row says noindex; only their file is read.
- Colors from the database (24 Dec): the Worker checks and remakes a color file with the CMS's default roles, not the site's own `src/site/colors.ts`, which the Worker can't import without an alias in the site's wrangler config.
- Screen check `checkAnchoredParts 1280` failed once in CI on 24 Dec (PR 2152, "the bar menu is not next to its button (below -20, above -318)"): passed on one rerun and 6 times locally, 3 of them with the CPU slowed 8x. Cause not found.
- Footer from the database (24 Dec): pages built ahead (/new, the components page) and the dev server still show `footer.json`'s footer.
- Deploy gateway: the Cloudflare deploy code ships inside the package (lib/deploy/cloudflare.mjs) until host apps can be written (apps.md, "The deploy contract"; providers.md "What's missing").
- Menu references (25 Dec): a Menu block in a page still stores `source` `menu` or `mobile-menu`, which are file names and no row has them. The import gives database menus short ids; the saved-menu choice (menu plan step 3) must write those.

## Gateway: what comes to an app (PR 2155, checked in code 24 Dec 2026)
- None of it is built: `receives`, `event`, `task`, `check`, `gateway.tasks.*`, `gateway.rules.*` and `gateway.email.send` for apps (`worker/index.js` calls only an app's `fetch` and `scheduled`).
- CI (PR 2156, 25 Dec 2026): `scripts/link-counts.test.mjs` and one test in `worker/editor-content.test.mjs` need the built package, so `npm run check` on a fresh clone runs them before its build and fails (inferred from the script order, not run on a fresh clone).
- Saving (25 Dec, read, not run): publishing a scheduled change keeps the old date_published column when the change has a new date, and one scheduled change that fails to publish stops the ones after it (storage.mjs publish, publishDue).

## App block names (read on claude/project-thread-2f318h, 2026-12-25; merged into feature/0.20 as PR 2159)
- Docs: the settings of every entries block show Content type, Tag and How many (blocks.md "Make a block dynamic"). Code: only core blocks have the setting; an app block is dynamic only when its stored data says so.
- Docs: an app entries block changes into other Entries blocks and back, and `blockType` is left out then. Code: app blocks offer no "Change to"; core blocks still use field props, not the stored names.
- Docs: Special and Forms blocks have their own schema.org types (blocks.md "Kinds of blocks"). Code: an app block without `componentType` is stored as `WebPageElement`, which fits a tool-like block only.
- Docs: every entries block sets `componentType`. Code: nothing checks that an app's entries block names one.
- Read, not run: in a database site an image in an app block can come back as an `ImageObject`, which the editor's image field refuses.

## Header from documents (header piece 8, 2026-12-25)

- The editor's Search view draws the icon button also in an app bar's center; only the frontend draws the search bar there (piece 11 draws headers in the editor).
- A header's Tabs block draws nothing while its menu is empty, so on a new site a ready-made header's second app bar is an empty row until the menu has pages (piece 9).
- ListFab and StartFab open a FAB menu while the FAB sits in the navigation rail, which m3.material.io's FAB menu guidelines say not to do (for the FAB's own thread).
- Open for Lars: which menu block `morpheme import` places once the header has no menu button (Tabs on every size, or a navigation sidebar block). Until then docs/develop/cli.md still says the import writes the header's `source` and `openFrom`.
- The header's own menu button (`source`, `nesting`, `tabs`, `openFrom`, `menuSide`; theme/components/Header.astro) is still in the code, while the docs give a header no menu button. It goes when the navigation sidebar block works on the frontend (menu plan step 4).
- `header.json` is turned into header documents each time it is read (lib/storage/headerDocuments.mjs). This goes when piece 11 saves header documents (docs/develop/data.md "storage" table).
- Piece 10 (2026-12-25) lists headers (new, copy, default, archive, where used) on database sites only. A header from that list can't be edited until piece 11, and only the header from the files opens the old form. A site that keeps content in GitHub keeps one header in `header.json` (docs/develop/data.md allows several).
- Nothing fills header rows from the files; a copy or New header saves them.
- While another header is the default, a page can't pick the header of the files (it has no row), until piece 11.
- A header with two app bars is drawn as two `header` elements; docs/components/app-bar/code.md says one.
- A layout's `header` is not read (layouts are not built).
- A navigation rail or sidebar block in a header's `text` is not drawn.
- The seven `--mo-comp-theme-logo-*` tokens (theme/styles/tokens/base/sys.css) are read by no CSS since Logo.astro was removed. `scripts/allowed.mjs` (locked) lists them, so removing them needs the owner's approval. The Style screen's logo tile setting is removed.
- The Menu block marks a section's tab as current on its sub-pages, as the old header did; the Menu docs only say the open page.
- An app block written without the editor (import, MCP) gets its `componentType` and entry types only if it states them: `appShapes` (lib/blocks.mjs) is filled by the editor, since Node can't load an app's definition.
- An app block's `inline.blockSettings`, `settings` and `typed` match plain field names (BlockDialog `settingsFields`, MarkdownEditor `rowFieldsOf`), not paths like `item.name`. No demo block uses them.

## Menus and the Tabs block (25 Dec; docs updated, code not; checked on feature/0.20 666daf7d)
- One block: the Menu block (`MenuTabs`: `src/standard/menutabs/`, `theme/blocks/menutabs/`, `lib/itemList.mjs` menutabs) merges into the Tabs block (`src/standard/tabs/`), which takes picked pages, a content type or a saved menu.
- Go with the merge: the demo page `demo/src/content/pages/blocks-menu.md` and the pending release note `release-notes/i18n/en-US/pending/menu-block.json` ("A new Menu block").
- Show submenus (`dropDowns`): off must hide an item with no page or address; today it is always a link. The dialog that says why (editor skill) is not built.
- Variants and icons: the code offers `PrimaryTabs` only, with no `showIcons` setting and no "Missing icons" dialog (editor skill).
- Header import: `lib/storage/globalsImport.mjs` sets `dropDowns: true` on the main menu; the docs don't say whether an import turns Show submenus on.
- Docs PR 2161 (25 Dec): `openFrom` is `Leading` or `Trailing` (code still `Left`/`Right`, the header thread changes it); Show icons also covers submenus; the hidden-item dialog has Cancel.
- After 0.20: `nesting: Panel` and `tabs: Rail` (section tabs at the top of the sidebar; `theme/blocks/NavigationSidebar.tsx` draws `DrillDown` and `FoldOut` only).

## Gateway step 2, piece 1: calls out (PR 2164)
- Three size-capped body readers: `lib/gateway/api.mjs` (`bodyOf`), `worker/media-providers.js` (`bytesOf`), `worker/mcp-client.js` (`bodyOf`). Move one into `lib/`.
- `@morphemecms/cms/gateway` has no type file, so a TypeScript `worker.js` gets no types.

## Flaky screen check: list loading (seen on PR 2166)
- `scripts/screens/density.mjs:717-722` fails when a slow runner makes a 0 ms load outlast the skeleton delay. The dashboard version at line 873 also measures the wait; the list version does not.

## Gateway step 2, piece 3: the door closes (branch claude/project-thread-nt5vfs)
- Apps can't save anything until step 3: `tools.github` and `env` are gone and `gateway.storage` isn't open to apps yet. Steps 2 and 3 ship in the same release.
- `gateway.md` names `fetch`, `receive`, `event`, `task` and `check`; the code calls `fetch(request, context)` and `scheduled(context)`, and `scheduled` stays until tasks are built (worker/index.js).
- The plan says an app in the site's own code below contract 9 has its server code left out and its page says why. Not built: `check:content` fails, so the build stops (scripts/check-content.mjs, read).

## Backend Menu screen (2026-12-25, PR 1 of menu plan step 2)
- A new header from the header list takes the menu named `Main menu` (`lib/storage/headerList.mjs`), not the menu the default header shows.
- The list form for a data file with `root` (`MenuList.tsx`, `DataFileFields.tsx`, the `root` branches in `DataForm.tsx`) has no collection left in the repo that uses it. Some of its classes are in `scripts/names.known.json` (locked).
- The backend's menu tree, "In menu" filter and block previews read menus through the signed-in documents route, so a signed-out demo shows none.
- `menu.json` `enabled: false` turned the header's menu off. A header read from files now always shows the main menu.
- A demo with a database doesn't show the Developer item of `scripts/demo-manual.mjs`: it writes `menus/menu.json`, which only fills an empty database.
- The page editor moves over to the shared pick up and move behavior later. The Menu screen uses it.
- The move announcements are written twice (`t.common.menus.moved`/`notMoved` and the sortable sample's in `parts.ts`), and `useSortable` has no call for a menu step, so Menu.tsx and SortableSample.tsx each run `stepMove`, apply it and announce it. Both belong to the shared behavior.
- `ListItem` with `expandToggle` ignores `onClick`, so Menu.tsx (and InlineList.tsx) catch the tap on the wrapper, and the keyboard can't open a menu item that has sub-items.
- Backend segmented lists that don't expand are the page color, so rows look flat (theme/styles/tokens/material/comp/list.css:61). The Menu screens use `expand` lists.
- Two copies of the library-list screen and module: `src/HeaderList.tsx` with `lib/storage/headerList.mjs`, and `src/editor/screens/menus/Menus.tsx` with `lib/storage/menuList.mjs`. "Where is this document used" is a text search per module, with no storage operation for it.
- Edit-in-a-side-sheet with keep or discard is built three times: `MenuList.tsx`, `LinkSheet.tsx` and `menus/ItemEditor.tsx`.

## Gateway step 2, piece 4: the build check (branch claude/project-thread-nt5vfs)
- Builds the "app below contract 9" gap listed under piece 3, for a build (`prebuild`, `ci-build`); `npm run check` still fails.

- Block cleanup (25 Dec 2026, block audit): block CSS with no user in morpheme-cms (`.mo-block-media`, `-copy-rows`, `-timeline`, `-small-screens`, `-facts`, `-badge`, `-icon-list`, `-cta`, `-tag`, `-terms`, `-link-row`; morpheme-apps not checked); Panel.tsx, Person.tsx and BlockHead.tsx have no importer in morpheme-cms, but apps may import them (lib/app-contract.md), so keep them; demo app blocks Events and Tickets write `<ul class="mo-block-list">` rows instead of using List.
- Steps and Table (25 Dec 2026): step entries are stored as `Thing` with no `itemListOrder` (docs/components/steps/data.md: `HowToStep`); the step heading is always `h3` (code.md: one level below the heading above); the table's region is named by the fixed word Table (table/data.md: the heading above, with `aria-labelledby`).

- Cookie consents: `docs/develop/data-model.md` makes a visitor consent an `AgreeAction` document; `worker/consent.js` keeps them in its own `consents` table (read 25 Dec, feature/0.20 658d3e05).

## Header and footer text (2026-12-25, PR 2185)

- A hand-written alignment line (`<div data-align="center"></div>`) directly before a block or `---` puts a class on it, so the block is not drawn, or the footer's bottom row is not split off (`lib/text-align.mjs`, `lib/blocks.mjs`, `lib/text-sections.mjs`). Page text has the same block case. The editor writes the line only before paragraphs and H3+ headings.
- Seen once locally on the PR branch: `check:starter` stopped on a Prettier warning about the test site's generated `wrangler.jsonc`. Not checked on `feature/0.20` without the change, or in CI.

## Gateway step 3, piece 1: app reads (2026-12-25, PR 2190)

- The GitHub provider's `get` by url ignores `previousUrls`.

## New page editor, piece 1 (25 Dec 2026, PR 2183)
- The new screen still shows search and notifications in its app bar; the design has neither. The shared `Screen` component needs the change.
- A scheduled change, or a scheduled draft, shows as Draft or Unpublished changes. A database keeps the time in the revision history; GitHub page files give none through the storage contract.
- The front page and the blog page with unpublished changes can't be drawn: their built pages have no text area to fill.
- A page with unpublished changes or a draft is drawn into a built page, so what sits outside its text and top (layout, template) is that page's.
- On a database site with page files left, opening a page reads the files once for each lookup (`worker/editor-content.js`, route `documents`, is not batched).

## Gateway step 3, piece 2: app saves (2026-12-25)

- A block with a `url` takes the unique `rows.url` column, so a block that links to an existing page cannot be saved (checked on feature/0.20). data-model.md says the column is empty for blocks. Apps are refused a block `url` until this is fixed.

## Blocks, components and apps (25 Dec 2026, plan step 1 docs)
- Apps can't add components (`src/apps/<app>/components/<name>/`, `shop/swatches` names, apps.md "Components from an app").
- Blocks still have `script.ts` (cards, carousel, expand, list, menutabs); blocks.md no longer names the file, and `src/standard/groups.test.mjs` still allows it.
- A page loads every block script, also of blocks it doesn't show (`theme/layouts/Base.astro`, plan step 4).
- docs/components/card/code.md "Build a block on the card" writes the card's markup by hand instead of using the `Card` component (card's own thread).

Docs left over after PR 2196 (merged 25 Dec), found in review:
- Component Code tabs still tell a block to write component markup by hand ("Build a block on ..."): button, button-group, card, carousel, expandable-list, footer, form, icon-button, list, navigation-bar, steps, table, tabs (button and card opened; the rest matched by heading). Each component's own thread.
- `docs/develop/behaviors/ripple.md` "Use the ripple" says a component of your own gets no ripple and has a block start the script itself. Contradicts apps.md (app components attach behaviors) and blocks.md (a block has no script).

## Theme icons (thread "Let themes choose the icons", 2026-12-25)

- PR 2203 (`iconReplacements`, merged) does not reach icons imported as raw Material files: the close, more and Aa buttons (`src/icon.tsx`), the editor's toolbars and block handle (`src/MarkdownEditor.tsx`, `src/contextualMenu.ts`, `src/blockHandleIcon.ts`, `src/editor/data/settings/meaningIcons.ts`) and `lib/snackbar.ts`, while `docs/develop/themes.md` "Icons" says the swap holds everywhere. A fix is written and not merged: branch `claude/theme-icons-raw-files`.
- Morpheme's own drawings are not served by name from the icon component (`src/icons/`, `src/editor/components/icons/`), as Lars asked. A fix is written and not merged: branch `claude/theme-icons-own-drawings`.
- A theme's own icon sets with custom names (step 2 of the approved theme icon plan) is not planned or built. `docs/develop/themes.md` still describes loose SVG files in a theme's `icons/`, which Lars said themes may not use.
- `themeIcon` (`site/theme.mjs`, the video play button) looks for the exact file only, so a theme or pack with just the regular drawing of a replacing name gets Material's filled one there.

## Built work against the docs (25 December 2026)

Docs and code compared on `feature/0.20` at 3b9e1da6, updated for the merges after it. Read from code, not a complete check. "New" wasn't on this list before; "listed" was.

### Fix first

1. Saving a page in the editor drops the author. `docs/develop/data-model.md:252`, `lib/storage/pageFiles.mjs:207`. Tested.
2. A change scheduled on a live page never publishes, while the editor says it's scheduled. `data.md:84`, `pageFiles.mjs:217`, `src/EntryForm.tsx:820`. Listed.
3. Changing a published post's address makes a new document, and its history stays behind. `data-model.md:248`, `src/EntryForm.tsx:604`, `pageFiles.mjs:189`. New.
4. Export and import don't work with D1, and export copies no files. `cli.md:10` and `:40`, `scripts/export.mjs:11`. New.
5. History has no default limit of 50. `data-model.md:350`, `lib/storage/storage.mjs:446`. New.

### Editor

6. Changing the icon pack needs a build; the docs say no deploy. `icons.md:65`, `src/editor/screens/style/IconPacks.tsx:32`. New. Clashes with "Global needs full build" (24 December).
7. Icon packs are chosen under Appearance, not Style › Icons. `icons.md:65`, `StyleIcons.tsx`. New.
8. The main menu has Lists, Redirects and Blocks, which the editor skill doesn't; Theme isn't under Style. `defaults/editor.ts:101` and `:109`. New.

### Frontend

9. Header submenus go one level only. `tabs/overview.md:34`, `src/standard/menutabs/view.ts:19`. New.
10. Header submenus open with the arrow only, not on hover. `menu/overview.md:9`, `theme/blocks/menutabs/View.tsx:33`. New.
11. A renamed menu is still called "Main menu". `navigation-rail/expanded.md:28`, `theme/blocks/navigationsidebar/View.tsx:36` (and `menutabs/View.tsx:18`). New.
12. A trailing sidebar keeps its button where the block is. `expanded.md:68`, `navigationsidebar/View.tsx`. New. Fixed by PR 2199.
13. Page sections fade in on scroll though nobody chose it. `motion.md:92`, `theme/styles/base.css:271`, `Section.astro:26`. New.
14. Page changes slide, and still fade with reduced motion. `motion.md:120`, `transitions.css:71`. New.
15. The Tabs block on a page isn't marked as navigation. `tabs/code.md:47`, `theme/blocks/tabs/View.tsx:7`. New.
16. The theme's typeface doesn't reach headings. `typography.md:17`, `theme/styles/type.css:47`. Listed.

### Apps, themes and commands

17. `app.json` field names differ (docs `name`, `morpheme`, `description`; code `label`, `hint`, `api`). `apps.md:188`, `lib/appManifest.mjs:52`. New.
18. The base theme is `saturn` (docs say `material`), and a theme change needs a build. `themes.md:13`, `site/theme.mjs:33`. New.
19. An app's ID is its folder name; the docs say the database gives it at install. `apps.md:20`, `lib/appId.mjs:3`. A store app's folder is its store ID. New.
20. Uninstalling deletes instead of archiving. `apps.md:35`. Listed.
21. `lib/app-contract.md:335` says apps can't save content, which is out of date. New.
22. `npm run migrate` in the starter calls a command that doesn't exist, and `check:content` checks files only. `cli.md:21` and `:65`, `starter/package.json:22`, `scripts/check-content.mjs:60`. `morpheme migrate` was removed on purpose (PR 1735), so fix `cli.md` and the starter, not the code. New.

### Change the docs instead

- `design-tokens.md:26`: `--mo-sys-elevation-level2` doesn't exist. The code has a `-shadow` and a `-color` token.
- `motion.md:66`: puts Motion under Appearance, but the editor has it under Style.
- The editor skill's Style row ("theme, colors, and icons") must list Color, Elevation, Icons, Motion, Shape, Spacing and Typography. Decided 25 December: "2 these are based on md3 which mean we need to support them."

### Planned, not built yet

- Editing a header as app bars.
- Own menus in the sidebar and in Tabs.
- The header's old menu button giving way to the sidebar.
- The new page editor's Save, Publish and panels.
- Scroll effects.
- Backups.
- Files in file storage.
- Accounts and roles.
- Sign-in, backup, email and media gateways.

### Not checked

- The Preview in a browser.
- The Material 3 pages.
- Speed rules, search engine data, MCP, the app store, layouts and editor screens at each window size.
- Blocks' own components (they're in the block fix plan).
- Accessibility.

## Tests that fail now and then (2026-12-25)

- `worker/editor-content.test.mjs`, "the colors are filled once, and a saved color is the live one": sometimes finds no kept purge of `PAGES_TAG` when all storage, gateway and worker tests run together. It never failed in 24 runs on its own. The cause isn't known.
