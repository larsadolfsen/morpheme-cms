# Deviations from Material 3

Morpheme builds on Material 3, and its design is its own. This file records, for the people who build Morpheme, each place where a component behaves differently from what m3.material.io prints, with its reason. It isn't published: morpheme.dev describes Morpheme on its own terms, and documents every component Morpheme has, whether Material 3 has it or not. A component Material 3 doesn't have, like the banner or the footer, isn't a deviation.

## Native links

Components: card, button group, carousel, list.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| Space or Enter activates a focused item | An item with a `url` is a native `a` link: Enter follows it, and Space scrolls the page | Google's Modern Web Guidance, Morpheme's source for how code is built: a native link keeps the browser's and the screen reader's own behavior |

## Modal navigation rail side

Components: navigation rail.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| A modal navigation rail opens from the left (start) side | On a compact window, the site's menu can open from the left or the right, chosen in the editor with the menu's `openFrom`, `Left` by default | Lars: a menu that opens from the right is a pattern sites commonly use |

## Lightbox

Components: card, carousel, full-screen dialog.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| No lightbox or image viewer | A full-screen dialog opened from a card or carousel image with `lightbox: true`, with a close icon button, previous and next icon buttons, and a count | Galleries are a common pattern on sites, and the parts are Material 3's: the full-screen dialog and icon buttons |

## Tabs in the navigation rail

Components: navigation rail, tabs.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| A navigation rail holds destinations, and tabs switch views inside a page | With `tabs`, a row of tabs in the header or at the top of the rail switches which section's destinations the rail lists | Documentation sites group a large menu into sections this way, and each tab and destination is still a Material 3 part |

## Fold-out and panel menus

Components: navigation rail, menu.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| A rail's destinations are one level, and sub-levels open in menus | `nesting` can fold sub-pages out in the rail, or open a wide panel of columns from a header link | Sites with many pages need both, and the editor chooses per window size |

## Breakpoints of a block

Components: every block that has `breakpoints`.

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| Breakpoints are window size classes, and Material Web writes its width rules as media queries | The page frame and navigation keep the five window breakpoints. A block counts the grid columns it covers, 4, 8, or 12, and its `breakpoints` hold `medium` and `large`: 4 columns behave as compact, 8 as medium, and 12 as large. No container queries and no pixel widths | Lars (frontend and backend): the site keeps all five breakpoints, and a block follows the columns it covers, so a side pane on a large screen is compact. Inside a block, expanded and extra-large can't be told apart, and Lars accepted that: "That's is right. If it is a problem we can change it later". `srcset` and `sizes` stay on the window |
