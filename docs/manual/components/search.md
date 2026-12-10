# Search

Search helps a person find information fast: a search bar that opens a search view with suggestions and results. The CMS's part is `Search` (the theme's, `theme/ui/Search.tsx`, script `theme/ui/search.script.ts`); the editor's command palette is its search view driven by React.

## Overview

- Use search for products with many items to manage, such as files or messages [M3: search/guidelines, Usage].
- Choose the entry point by what search is for: a search bar to search the contents of one view; a search app bar when search is the primary, global function; a search icon button when search is a secondary action [M3: search/guidelines, Different ways to search].
- Place the search bar at the top of the content, below a title, close to what it searches. It stays in its pane and scales with it; its inside parts anchor to the left and right [M3: search/guidelines, Placement and Adaptive design].
- Focused search opens from the bar. Before typing it can show earlier searches and suggestions; as the person types, suggestions or results appear; it can also wait for a query. The back icon releases focus, dismisses the list and returns the bar to its first state [M3: search/guidelines, Behavior].
- Suggestions and results are a list (`List`, `ListItem`). Add variety and context: leading icons, category labels (Recent, Contacts, Suggestions), avatars, filter chips; use gaps to separate groups [M3: search/guidelines, Search suggestions & results].
- Style: contained is the recommended style; divided (baseline) is not recommended [M3: search/specs, Configurations]. `kind` is `contained` (the default) or `divided`.
- Layout: full screen is the default on compact windows, docked on medium and expanded; the view swaps between them as the window changes [M3: search/guidelines, Adaptive design]. The CMS's view is a `<dialog>`: full screen below the medium breakpoint and docked under the bar from it.
- M3 lists Web and Web: Expressive as unavailable, so the CMS builds search from the tokens `md.comp.search-bar.*` and `md.comp.search-view.*` [M3: search/overview; owner, 15 Nov 2026: "Priority: 1 Modern web, 2 MD3 Expressive, 3 MD3 …"].

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Search bar | width 360dp at least, 720dp at most; height 56dp; shape `md.sys.shape.corner.full`; container `surface-container-high`; label start-aligned | M3: search/specs; tokens `md.comp.search-bar.*` |
| Margins | unfocused 24dp, focused 12dp (the contained bar grows wider when focused) | M3: search/specs, Measurements; guidelines, Anatomy |
| Icons | 24dp; leading icon `on-surface`, trailing icon `on-surface-variant`; avatar 30dp with a 48dp target | M3: search/specs; tokens |
| Text | hint (supporting text) and input text `body-large`; hint `on-surface-variant`, input `on-surface` | M3: search/specs; tokens |
| States | hover and press state layer `on-surface`; focus indicator `secondary` | M3: search/specs; tokens |
| View header | full screen 72dp, docked 56dp | M3: search/specs; tokens `md.comp.search-view.*` |
| View container | full screen `surface-container-low`, docked `surface-container-high`; docked shape `extra-large`, results shape `medium`; gap between bar and results 2dp | M3: search/specs; tokens |
| Divided | divider `outline` between bar and results | M3: search/specs; tokens `md.comp.search-view.divider.color` |

- A search bar holds one or two trailing icons or icon buttons at most, or an avatar with one other icon button. A leading side is a navigation icon button or a non-functional search icon. A clear icon shows while focused with text [M3: search/guidelines, Icons & icon buttons].
- The container colour: use surface container roles more than one step apart, so a bar in `surface-container-high` does not stand on a `surface-container` background [M3: search/guidelines, Container color].
- Class names: `mo-search` (`mo-is-divided`), `mo-search-bar` with `__field`, `__input`, `__leading`, `__placeholder`, `__trailing`; `mo-search-view` with `__header`, `__input`, `__clear`, `__results`, `__filters`, `__group`, `__group-label`, `__empty`, `__docked`, `__live`, `__body` (`docs/class-names.md`).
- Tokens: M3's names with the prefix (`--mo-comp-search-bar-container-height`, `-container-color`, `-container-shape`, `--mo-comp-search-view-docked-container-shape`, `-contained-docked-results-shape`, and the others of `docs/m3-tokens/md.comp.search-bar.json` and `md.comp.search-view.json`), declared on `:where(.mo-search)` in `@layer components` in `theme/styles/tokens/ui/comp/search.css`; Material's values are in `theme/styles/tokens/material/comp/search.css`. Where M3 prints a colour and an opacity (the hover state layer), a `-mix` token holds the mix. Tokens M3 does not print (`--mo-comp-search-bar-hover`, `-line`, `--mo-comp-search-view-line`, `-min-height`, `-max-height`, `-option-surface`, `-results-padding`, `-scrim`) are in the same file and in `scripts/m3-tokens.ours.mjs` [owner, 4 Dec 2026: "Everything must come from a token. If there is a calculation the calculation must be in a token."; token pattern rules 3 to 7].
- A theme sets its tokens on `.mo-search`, unlayered, never the current-value tokens [token pattern rule 8].

## Guidelines

Which export to use:

| Where | Use |
| :--- | :--- |
| The editor, a list's search in place | `SearchBar` (`value`, `onChange`, `label`) and `SearchRow` (with `sort`, `filter`, `date`, `seo`, `view` icon buttons beside it, always in this order) from `src/ui.tsx` |
| The editor, a bar that opens the view | `SearchBarButton` from `src/ui.tsx` (`label`, `open`, `keys`, `onOpen`) |
| The editor, the search icon button in the top bar | `SearchButton` in `src/Screen.tsx`; the start screen's bar is `PaletteBar` there |
| A site's bar and view | `SiteSearch` from `src/themeUi.ts`: `label`, `backLabel`, `clearLabel`, `emptyText`, `results`, `leadingIcon`, `trailing`, `kind` |
| A view driven by React | `SiteSearchView` with `SearchViewItem` and `SearchKind` from `src/themeUi.ts` |
| An Astro component | `searchClass`, `searchClasses(kind)` from `@theme/ui/Search` |

Never draw a search of your own [developer skill, hard rule: no own components].

- On the site `search.script.ts` opens the view from the bar, puts the focus in the field, closes it with the back button, Escape or a tap outside, narrows the results to what is written, moves through them with the arrow keys (`aria-activedescendant` on the field, `aria-selected` on the option) and follows the option with Enter. The page behind does not scroll while the view is open. Enter counts only as an action when no input method is composing (`lib/enterKey.mjs`) [M3: search/accessibility, Keyboard navigation; MWG: ime-safe-enter-submit].
- The field is `role="combobox"` over a list of options; its name is the hint. The list is announced as a list, and a change in the results is announced through `liveText` [M3: search/accessibility, Autosuggest; Labeling elements].
- Results show the input text, no longer in focus, after a search is queried. A focused search shows a clear status that it searches content (a search icon or a label such as Quick results) [M3: search/guidelines, Search results].
- `SearchView` takes grouped results (`SearchViewItem`: `headline`, `supporting`, `icon` or `thumb`, `shortcut`, `onRemove` for a recent search, `disabled`, `pressed`), `filters` for filter chips, `activeId`, `onActivate`, `onClose` and `dock` to place it under a bar. Nothing is searched in it: the caller gives the results for `query`.
- The focus ring on the search field shows for keyboard focus only, never after a mouse click or a tap. M3's search page prints no ring for the field ("individual elements maintain their own interaction states"). The ring is read from `data-mo-input` (`theme/ui/inputModality.ts`, `search.css`) [owner, 21 Nov 2026; `docs/material-deviations.md`, *The search view*].
- The search view on a phone takes the whole window and puts the focus in the field ("often a leading icon button or text field") [M3: search/accessibility, Initial focus; `docs/material-deviations.md`].

### The editor's search

- The command palette (`src/CommandPalette.tsx`) is one search over the editor's actions, the places in the main menu, and pages and posts by title. `Ctrl+K` (`⌘K` on a Mac) opens it, also with the cursor in text, and so does the search icon button in the top bar. It is made of the search view; M3 has no page for a command palette. Before typing it shows earlier searches (a history icon and a button that removes each, kept in this browser only) over what was run last and what is suggested; with a query it shows groups, the current context's first, and filter chips (Actions, Pages, Posts, Images, Files) [`docs/material-deviations.md`, *Command palette*; M3: search/guidelines].
- **SV6.** The start screen shows the search bar all the time. On a phone it is narrower than M3's 360dp minimum, because it stands 16dp from the window's edges, the page's margin, and the margins win. Everything else follows M3: the contained bar, 56dp, is the first thing below the top bar, and from medium it is the search app bar's field in the top bar, at most 720dp wide [owner, 15 Nov 2026: "On the front page show the search field all the time"; status kept as an editor exception, owner, 21 Nov 2026: "We are focusing on the theme, not choices I have taken in the backend."].
- **P2.** The editor draws no context menu: a right click opens the browser's own menu everywhere. The tools are on the bar, in its `⋮` and in the palette [owner, 13 Nov 2026: "So we keep the no right click menu."; status kept, owner, 21 Nov 2026].
- Every other screen keeps the search icon button, as M3 says for search as a secondary action [M3: search/guidelines, Different ways to search].
- A list's search in place (`SearchBar`, `SearchRow`) is the theme's contained bar with an `<input type="search">`, narrowing the list as it is written in. M3 prints no search in place, so this part is the CMS's own use of the bar.

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/search/overview, /specs, /guidelines, /accessibility · MWG: ime-safe-enter-submit · Every site: gets the same search and tokens; a theme changes it by setting its M3 tokens on `.mo-search`.
