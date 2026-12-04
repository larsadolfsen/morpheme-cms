# Material 3 gap register

Owner, 1 Dec 2026: "I found out we where missing transitions. I wonder what else we missed. Go through md3 pages to see what we missed",
then "Your job is to make sure we align with md3 at first priority". Kept by the Architect (skill `cto`, *Material 3 alignment comes
first*). Every place where the CMS (the site, the theme Material or the editor) does not do what m3.material.io prints, with the version
that closes it. A gap leaves this list when its version is released; a new one is added when it is found.

**How it was made (1 Dec 2026).** Every page under `/components/` (36 components, every tab) and `/foundations/` and `/styles/` (92
pages) read with Playwright and compared with `origin/feature/0.19.8`. Left out as already planned: page transitions and skeleton
loaders (`plans/2026-12-01-page-transitions.md`), token and class names (0.19.10), WCAG (set aside until 0.27.3), multilingual content
(4.1), the customizer (3.1). Left out as not for a website: watches, XR, push and SMS notifications, Android's height breakpoints. Two
pages timed out (`/styles/color/choosing-a-scheme`, `/styles/color/system/how-the-system-works`); the other colour pages cover them.
The rows for 0.19.8 were checked by the Architect on the pages themselves.

**Covered with no gap:** 21 of 36 components; elevation, spacing and motion (apart from transitions); states, state layers, ripple,
long press and the shortcuts sheet; the fixed, dim, bright and inverse colour roles; the 10-step shape scale and the pressed-shape morph.

## The gaps

| # | Gap | What M3 prints (page) | Today | Version |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Carousel next and previous buttons | "Only hero carousels have built-in next and previous actions. If adding these buttons to other carousels, they should appear when the carousel is hovered or focused." (`/foundations/desktop/components`) | None in any layout | **0.19.8** (`plans/2026-12-01-carousel-lightbox-m3-gaps.md`, 1) |
| 2 | Cut-off carousel text | "If there's an ellipsis, but no way to show the truncated text, it is not accessible." (`/foundations/writing/text-truncation`) | One line, no way to read the rest when the item has no link | **0.19.8** (same plan, 2: the Show all page shows it in full) |
| 3 | Lightbox zoom | "Double tap … zoom in and out"; "Include dedicated + and - icon buttons"; "two-finger pinch-to-zoom" (`/foundations/interaction/gestures`, `/foundations/desktop/interaction`) | Swipe and scroll only | **0.19.9** (same plan, 3) |
| 4 | Top app bars and the navigation bar hide on scroll; flexible app bars collapse | App bars and navigation bar, Guidelines, scroll behaviour (`/components/app-bars`, `/components/navigation-bar`) | Always shown, never collapse | **0.23.6** App bars on every screen |
| 5 | Search bar scroll behaviour | Search, Guidelines (`/components/search`) | Not built | **0.23.6** |
| 6 | Overflow menu in toolbars and app bars | Toolbars and app bars move actions that don't fit into an overflow menu (`/components/toolbars`, `/components/app-bars`) | Actions wrap or are cut | **0.23.3** (the block menu) and **0.23.6** (app bars) |
| 7 | Floating toolbar on scroll | Toolbars, Guidelines (`/components/toolbars`) | Not built | **0.23.3** |
| 8 | Selecting many: Shift-click, Ctrl-click, Select all; multi-select in Pages and Posts | "Select a range: Shift + click", "Control + click", "Select all" (`/foundations/desktop/interaction`) | `SelectionBar` in Library, Deleted, Redirects, Media, Notifications; no Shift or Ctrl; none in Pages and Posts | **0.23.6** (the list screens) |
| 9 | Resizable panes | "Drag handles can be used to resize panes … persistent resizing behavior remembers a person's pane width" (`/foundations/layout/scaffold/panes`) | Fixed widths | **0.23.7** (side sheets) |
| 10 | Detached side sheet | Side sheets, the detached variant (`/components/side-sheets`) | Docked only | **0.23.7** |
| 11 | List reorder | Lists, `md.comp.list.reorder` (`/components/lists`) | Drag handles of our own per screen | **0.23.2** (inline parts) |
| 12 | Swipe between tabs | Tabs, Guidelines (`/components/tabs`) | Tap only | **0.23.9** UI fixes |
| 13 | Date picker swipe; modal date input; inline time input | Date and time pickers (`/components/date-pickers`, `/components/time-pickers`) | Not built | **0.23.9** |
| 14 | Rich tooltip with two buttons; icon button tooltip on the site | Tooltips (`/components/tooltips`) | Plain tooltip in the editor only | **0.23.9** |
| 15 | Submenu shape change; nav bar badge hidden when selected; card swipe and reorder; button group overflow | Menus, Navigation bar, Cards, Button groups | Not built | **0.23.9** |
| 16 | Not-allowed cursor over an invalid drop target | "Display a prohibitive cursor symbol over invalid drop targets" (`/foundations/desktop/interaction`) | None | **0.23.9** |
| 17 | Alt text quality | "recommended length … 140 characters", "Don't start alt text with 'image of'", "Don't repeat the caption" (`/foundations/content-design/alt-text`) | The rating checks only that an image is described | **0.22** Page accessibility |
| 18 | Tabular figures in tables | "Use tabular figures … in tables" (`/styles/typography/applying-type`) | Used in prices and panels, not the Table block | **0.24.1** |
| 19 | A colour scheme per card or section | "each card is colored with a scheme sourced from its main image" (`/styles/color/advanced/apply-colors`) | Per page only | **0.25** Colours |
| 20 | Icon styles and axes | "three styles: outlined, rounded, and sharp", "weight, fill, grade, optical size", grade "-25 … on a dark background", baseline "approximately 11.5%" (`/styles/icons/applying-icons`) | Outlined 400 and `-fill` only | **0.32.0** icons (owner, 1 Dec 2026: "icons can move to the version where we look at icons") |
| 21 | Emphasized type | "30 type styles: 15 baseline and 15 emphasized" (`/styles/typography/overview`) | Done: the 15 emphasized styles are tokens (`--mo-sys-typescale-emphasized-*`); components read the baseline, as M3 says; the 3 prominent label weights and the lead tokens are removed | **0.19.9** (step 2.11) |
| 22 | Editorial type and variable axes; line height by script | "Create tokens for editorial treatments"; "adapt line height automatically based on language script height" (`/styles/typography/…`) | None | **0.27.3** |
| 23 | Shape library and cut corners | "M3 has 35 shapes … often used to mask imagery"; "customized from rounded to cut" (`/styles/shape/…`) | Only the loading indicator uses the shapes; no cut corners | **0.27.3** |
| 24 | Right to left | "Layouts should support both LTR and RTL … through mirroring" (`/foundations/layout/bidirectionality-rtl`); RTL as a token context (`/foundations/design-tokens/overview`) | No `dir` on `<html>`, about 100 left or right properties, only the drawer mirrors | **4.1** Multilingual sites |
| 25 | Component values that differ from M3's tokens | Each component's Specs tab and `docs/m3-tokens/*.json` | The `fix` entries of `scripts/m3-render.allow.mjs` (36) and `scripts/m3-tokens.allow.mjs`: button colours, icon and label sizes, line heights; icon button and FAB sizes and colours; outlined card colours; dialog and search widths; chip height; text field icon size; slider label colours; navigation entries | **0.19.9** (owner, 2 Dec 2026: moved from 0.19.12) |
| 26 | M3's deprecated variants still offered | "Small FAB size is no longer recommended", "Surface color FABs are no longer recommended"; segmented buttons "no longer recommended … use the connected button group instead" | Small and surface FAB, the segmented button, the cards' own `actionsAlign` prop | **0.19.9** (removed with no regard for old themes or apps; owner, 2 Dec 2026) |
| 27 | Enter and exit move by M3's rules | "Transitions that exit, dismiss, or collapse an element use shorter durations"; "Transitions that cover small areas of the screen have short durations. Those that traverse large areas have long durations" (`/styles/motion/easing-and-duration/applying-easing-and-duration`, read 1 Dec 2026; the page's easing types are the legacy system, which our springs replace, as M3 says) | Dialog and Lightbox animate in only; menus use one spring both ways; the speed is chosen per component, not by these rules | **0.19.9** (`plans/2026-12-01-page-transitions.md`, rule 7) |

Already planned elsewhere: user-controlled contrast, static colours, custom roles, fidelity and harmonize (0.25); fonts (1.6); the
context menu on a secondary click (0.23.7).
